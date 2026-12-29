import { BARS, field } from "@/lib/bars";
import { example } from "@/lib/example";

/**
 * The opening scene: the logo's seven bars as glass monoliths in a calm sea before sunrise.
 * One fragment shader traces it all: sky, sun, bars, water and the reflections in it.
 * Scrolling flies the camera between two bars and into the light. Touching the water makes rings.
 */
const vert = `attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const frag = `
precision highp float;
uniform vec2 uR,uPan; uniform float uT,uF,uDay,uWhite,uNight,uPale; uniform vec3 uC,uS; uniform mat3 uM;
uniform vec4 uB[7]; uniform vec4 uP[5];
const float DEPTH=.42;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }

vec3 sky(vec3 d){
  float h=max(d.y,0.), az=.5+.5*dot(normalize(d.xz+1e-5),normalize(uS.xz)); az=pow(az,mix(7.,3.,uDay));
  vec3 c=mix(mix(vec3(.62,.225,.085),vec3(1.05,.56,.30),uDay),mix(vec3(.17,.062,.045),vec3(.62,.27,.15),uDay),smoothstep(0.,.17,h));
  c=mix(c,mix(vec3(.016,.024,.033),vec3(.20,.13,.12),uDay),smoothstep(.06,mix(.46,.95,uDay),h));
  c=mix(mix(vec3(.018,.026,.035),vec3(.13,.09,.085),uDay),c,az);
  vec2 q=vec2(d.x/(h+.16)*1.1+uT*.006,d.y*19.);
  float cl=noise(q)*.6+noise(q*vec2(2.3,2.)+7.)*.4; cl=smoothstep(.46,.86,cl)*smoothstep(.015,.07,h)*(1.-smoothstep(.2,.46,h));
  float s=max(dot(d,uS),0.);
  c+=vec3(.95,.36,.13)*pow(s,14.)*mix(.24,.5,uDay)+vec3(1.,.55,.28)*pow(s,110.)*mix(.4,.9,uDay);
  vec3 disc=mix(vec3(1.02,.50,.24),vec3(1.12,.86,.66),clamp(.25+uDay+(d.y-uS.y)*7.,0.,1.));
  c=mix(c,disc,smoothstep(.99662,.99708,s));
  c=mix(c,c*.42+vec3(.10,.035,.02)*az,cl*mix(.8,.45,smoothstep(.9966,.9972,s)));
  vec3 night=mix(vec3(.050,.105,.135),vec3(.011,.022,.032),smoothstep(0.,.42,h))*mix(.75,1.25,az)*(1.-cl*.35);
  c=mix(c,night,uNight*(1.-.75*smoothstep(.99662,.99708,s)));
  if(uPale>0.){
    // Broad daylight: the page's own off-white, a low haze and a white sun.
    vec3 light=mix(vec3(1.0,.955,.89),vec3(1.015,1.005,.965),smoothstep(0.,.30,h))-vec3(.075,.07,.06)*cl*.55;
    light=mix(light,vec3(1.18,1.12,1.0),.75*pow(s,60.)); light=mix(light,vec3(1.35),smoothstep(.99662,.99708,s));
    c=mix(c,light,uPale);
  }
  return c;
}
float bars(vec3 o,vec3 d,out vec3 n,out vec4 b){
  float best=1e4; vec3 inv=1./(d+vec3(1e-6));
  for(int i=0;i<7;i++){
    vec4 q=uB[i]; vec3 half_=vec3(q.y,8.,DEPTH), c=o-vec3(q.x,q.z-8.,0.);
    vec3 a=-c*inv,k=abs(inv)*half_,t1=a-k,t2=a+k; float tn=max(max(t1.x,t1.y),t1.z),tf=min(min(t2.x,t2.y),t2.z);
    if(tn<tf&&tn>0.&&tn<best){ best=tn; b=q; n=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz); }
  }
  return best;
}
vec3 glass(vec3 p,vec3 d,vec3 n,vec4 b){
  float u=clamp((p.x-b.x)/b.y,-1.,1.), top=b.z-p.y; vec3 c;
  if(abs(n.z)>.5){
    // Fluted glass: every bar bends the sky behind it like a lens.
    vec3 r=normalize(d+vec3(-u*(.10+.16*u*u)-.02,.0,0.)); float low=smoothstep(.0,-.12,r.y); r.y=max(r.y,.004);
    c=sky(r)*vec3(.80,.74,.72)*(1.-.62*low);
    float px=.028/b.y, edge=smoothstep(1.-px*1.6,1.-px*.4,abs(u));
    c*=mix(1.,.34,smoothstep(.35,1.,-u))*mix(1.,.6,smoothstep(.8,1.,u));
    c+=vec3(.030,.042,.052)*(1.-.5*abs(u));
    c+=mix(vec3(.55,.24,.12),vec3(1.,.72,.5),uDay)*edge*(.28+.5*step(0.,u));
  } else if(abs(n.x)>.5){
    float s=max(0.,dot(n,normalize(vec3(uS.x*3.,0.,uS.z)))); float w=(p.z+DEPTH)/(2.*DEPTH);
    c=sky(normalize(vec3(-n.x*.12+uS.x,.05,-1.)))*(.10+.46*pow(1.-w,2.2))*mix(1.,.30,smoothstep(.3,4.2,p.y))*(.86+.14*noise(vec2(p.z*34.,p.y*.7)))+vec3(.018,.022,.026);
    c+=vec3(1.,.62,.38)*smoothstep(.97,1.,1.-w)*.22;
  } else c=sky(reflect(d,n))*.8;
  c+=vec3(1.,.66,.42)*smoothstep(.035,.0,top)*.35;
  if(uPale>0.){
    // By day the bars turn to solid copper glass, dark on one side as in the logo's gradient.
    float w=abs(n.z)>.5?u*.5+.5:n.x>0.?.75:.05, y=clamp(p.y/max(b.z,.1),0.,1.);
    vec3 k=mix(vec3(.040,.034,.036),vec3(.52,.20,.09),smoothstep(.05,.75,w)); k=mix(k,vec3(1.02,.62,.42),smoothstep(.72,1.,w)*.75);
    k*=.72+.5*y; k=mix(k,k*1.45+vec3(.10,.035,.01),b.w); k+=vec3(.5,.36,.26)*smoothstep(.045,0.,top);
    c=mix(c,mix(k,c,.10),uPale);
  }
  c+=vec3(1.,.62,.38)*b.w*(.12+.5*smoothstep(1.2,0.,top))*(1.-uPale);
  return c*mix(mix(.45,.8,uPale),1.,smoothstep(0.,.5,p.y));
}
vec2 swell(vec2 p,float far){
  vec2 g=vec2(0.),d=vec2(.94,.34); float f=.55,a=.030;
  for(int i=0;i<8;i++){
    float ph=dot(d,p)*f+uT*sqrt(f)*.95+float(i)*1.7; float c=cos(ph); g+=d*c*a; p+=d*c*a*1.6;
    d=mat2(.54,-.84,.84,.54)*d; f*=1.62; a*=far>12.+float(8-i)*7.?.0:.93;
  }
  return g;
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uR)/uR.y-uPan; vec3 d=normalize(uM*vec3(uv,uF)),o=uC,n,c; vec4 b;
  float tb=bars(o,d,n,b), tw=d.y<-.0004?-o.y/d.y:1e4;
  if(tb<tw) c=glass(o+d*tb,d,n,b);
  else if(tw<1e3){
    vec3 p=o+d*tw; vec2 g=swell(p.xz,tw)/(1.+tw*.028);
    for(int i=0;i<5;i++){ vec4 r=uP[i]; if(r.w<=0.) continue; vec2 v=p.xz-r.xy; float l=length(v)+1e-3,x=l-r.z*1.5; g+=v/l*sin(x*9.)*exp(-abs(x)*2.6)*exp(-r.z*.95)*r.w*.2; }
    n=normalize(vec3(-g.x,1.,-g.y)); vec3 r=reflect(d,n); r.y=abs(r.y)+.002; r=normalize(r);
    vec3 m; vec4 k; float tr=bars(p+vec3(0.,.002,0.),r,m,k);
    vec3 re=tr<1e3?glass(p+r*tr,r,m,k):sky(r);
    if(tr>1e3) re+=vec3(1.5,.72,.30)*smoothstep(.9962,.9972,dot(r,uS))*(.8+uDay*.5);
    float f=.03+.97*pow(1.-max(dot(n,-d),0.),4.);
    c=mix(mix(mix(vec3(.007,.014,.019),vec3(.07,.075,.075),uDay),vec3(.50,.56,.56),uPale),re,clamp(mix(.12,.42,uPale)+.88*f,0.,1.)*.92);
    vec3 e=normalize(vec3(d.x,.006,d.z)); c=mix(c,sky(e),1.-exp(-tw*.0085));
  } else c=sky(d);
  c=c*1.18/(1.+c*.24);
  vec2 q=gl_FragCoord.xy/uR; c*=mix(1.,smoothstep(1.35,.35,length((q-.5)*vec2(1.,1.1))),.35*(1.-smoothstep(0.,.6,uWhite))*(1.-uPale));
  float sun=max(dot(d,uS),0.), w=clamp(uWhite*2.2-(1.-pow(sun,2.))*1.2,0.,1.); w=w*w*(3.-2.*w);
  c=mix(c+vec3(1.,.72,.48)*uWhite*.35*(1.-w),vec3(.96078,.95686,.94118),max(w,smoothstep(.82,1.,uWhite)));
  c+=(hash(gl_FragCoord.xy+fract(uT)*61.)-.5)*.014*(1.-w);
  gl_FragColor=vec4(c,1.);
}`;

const X = [0, 6.5, 13.5, 21.5, 30.5, 40.5, 52];
type Shot = { at: number; x: number; y: number; z: number; yaw: number; pitch: number; f: number; px: number; py: number; sun: number; day: number; white: number; night: number; pale: number; sx: number };
const smooth = (t: number) => t * t * (3 - 2 * t), lerp = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (t: number) => Math.max(0, Math.min(1, t));
const cx = (i: number) => (X[i] + BARS[i] * 0.6 - 30.25) / 6;
const GAP = (38.25 - 30.25) / 6;

export function start(host: HTMLElement, canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("No WebGL");
  const pr = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr);

  const phone = matchMedia("(pointer: coarse)").matches;
  let W = 0, H = 0, tall = false, scale = phone ? Math.min(devicePixelRatio, 1.15) : Math.min(1.5, Math.max(1.35, devicePixelRatio)), shots: Shot[] = [], end: Shot, far: Shot, noon: Shot, low: Shot, high: Shot;
  const size = () => { canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale); gl.viewport(0, 0, canvas.width, canvas.height); };
  const layout = () => {
    // The canvas is as tall as the largest viewport, so a phone's address bar never resizes it.
    const w = host.clientWidth, h = host.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h; const a = W / H; tall = a < 0.9;
    const s = (at: number, o: Partial<Shot>): Shot => ({ at, x: 0, y: 1, z: 9, yaw: 0, pitch: 0, f: 1.7, px: 0, py: 0, sun: 0.075, day: 0, white: 0, night: 0, pale: 0, sx: 0, ...o });
    // Distance that lets the whole logo fit the width of this screen.
    const z = (5.1 * 1.7) / ((tall ? 0.84 : 0.66) * a), px = tall ? 0 : a * 0.16, py = tall ? -0.2 : 0.02;
    shots = [
      s(0, { z, px, py, y: 0.95 }),
      s(0.27, { x: tall ? 0.7 : 0.2, z: tall ? z * 0.52 : z * 0.66, y: 0.7, px: px * 0.4, py: tall ? -0.12 : -0.1, sun: 0.095, day: 0.12 }),
      s(0.5, { x: GAP, z: 2.4, y: 0.62, py: -0.12, sun: 0.12, day: 0.36 }),
      s(0.71, { x: GAP + 0.1, z: -3, y: 0.85, py: -0.1, sun: 0.17, day: 0.72 }),
      s(1, { x: GAP + 0.5, z: -9, y: 1.5, py: 0, sun: 0.26, day: 1, white: 1 }),
    ];
    end = s(1, tall ? { z: z * 1.05, y: 1.1, py: 0.12, sun: 0.045, day: 0 } : { x: -3.9, z: 12.6, y: 0.8, py: -0.1, sun: 0.05, day: 0.04 });
    end.sx = tall ? 0.03 : 0.415;
    // Dusk starts far out, with the bars small on the horizon, and drifts in to the contact form.
    far = { ...end, x: tall ? 0 : -1.5, z: z * (tall ? 1.7 : 1.9), y: 1.5, px: 0, py: tall ? -0.6 : -0.64, sun: 0.035, sx: tall ? 0.06 : 0.13, night: 0.55 };
    noon = s(0, tall ? { z: z * 0.6, y: 1.1, py: -0.74, sun: 0.3, pale: 1 } : { z: 11.5, y: 1.35, px: a * 0.47, py: -0.3, sun: 0.3, pale: 1, sx: 0.2 });
    // The example client: low and close to the last, tallest bar, first at night, then after sunrise.
    low = s(0, tall ? { x: 0.4, z: z * 0.92, y: 0.8, py: -0.34, sun: -0.12, night: 1 } : { x: 6.2, z: 7.2, y: 0.7, yaw: 0.5, px: a * 0.27, py: -0.46, sun: -0.12, night: 1 });
    high = s(1, tall ? { ...low, y: 1, sun: 0.1, night: 0, day: 0.25 } : { ...low, x: 5.7, z: 7.7, y: 1.05, yaw: 0.46, sun: 0.1, night: 0, day: 0.25 });
    size();
  };
  layout();

  const names = ["uR", "uPan", "uT", "uF", "uDay", "uWhite", "uNight", "uPale", "uC", "uS", "uM", "uB", "uP"] as const;
  const U = {} as Record<(typeof names)[number], WebGLUniformLocation | null>;
  let ready = false;
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const boot = () => {
    // Asking for the result early would freeze the page while the driver compiles.
    if (parallel && !gl.getProgramParameter(pr, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr) || [vert, frag].length); cancelAnimationFrame(raf); return false; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of names) U[n] = gl.getUniformLocation(pr, n);
    host.classList.add("on"); document.documentElement.classList.add("sea");
    return (ready = true);
  };

  const rise = new Float32Array(7).fill(still ? 1 : 0), vel = new Float32Array(7), lift = new Float32Array(7), glow = new Float32Array(7);
  const rings = Array.from({ length: 5 }, () => [0, 0, 9, 0]), B = new Float32Array(28), P = new Float32Array(20);
  let clock = 0, age = 0, mx = 0, my = 0, ax = 0, ay = 0, over = false, hover = -1, ring = 0, key = 0, ping = field.ping, lastX = 0, lastY = 0, cam = { ...shots[0] };
  const KEYS = Object.keys(cam) as (keyof Shot)[], from = { ...cam }, goal = { ...cam }, tops = new Float32Array(7).fill(-0.4), was = new Float32Array(7).fill(-0.4), pop = new Float32Array(7);
  let shown = "", since = 9, fresh = true, near = cx(0);

  const view = (px: number, py: number) => {
    // Pointer position to a ray, with the same maths as the shader.
    const u = (px * 2 - W) / H - cam.px, v = (H - py * 2) / H - cam.py;
    return { dx: u / cam.f, dy: v / cam.f };
  };
  const splash = (px: number, py: number, amp: number) => {
    const { dx, dy } = view(px, py);
    if (dy > -0.015) return;
    const t = cam.y / -dy; if (t > 26) return;
    rings[ring++ % 5] = [cam.x + dx * t, cam.z - t, 0, amp];
  };
  const barAt = (px: number, py: number) => {
    if (cam.z < 1.5) return -1;
    const { dx, dy } = view(px, py), x = cam.x + dx * cam.z, y = cam.y + dy * cam.z;
    return y < 0 || y > 6 ? -1 : X.findIndex((v, i) => Math.abs(x - (v + BARS[i] * 0.6 - 30.25) / 6) < BARS[i] * 0.1 + 0.12);
  };
  const busy = (e: Event) => (e.target as Element).closest?.("a,button,input,textarea,label,.head");
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mx = (e.clientX / W) * 2 - 1; my = (e.clientY / H) * 2 - 1; over = !busy(e); hover = over ? barAt(e.clientX, e.clientY) : -1;
    if (over && Math.hypot(e.clientX - lastX, e.clientY - lastY) > 110) { lastX = e.clientX; lastY = e.clientY; splash(e.clientX, e.clientY, 0.5); }
  };
  const press = (e: PointerEvent) => { if (busy(e)) return; const i = barAt(e.clientX, e.clientY); if (i >= 0) { vel[i] -= 1.6; glow[i] = 1; if (field.stage === "day") dispatchEvent(new CustomEvent("bar", { detail: i })); } else splash(e.clientX, e.clientY, 1); };
  // Typing a web address plays the bars, one per character.
  const type = (e: Event) => { if ((e.target as HTMLInputElement).name === "audit") { const i = key++ % 7; vel[i] += 1.1; glow[i] = 0.8; } };
  addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", press, { passive: true });
  addEventListener("resize", layout); document.addEventListener("input", type);

  const draw = (dt: number) => {
    clock += dt; age += dt * (field.p > 0.06 ? 3 : 1); // someone already scrolling should find the bars standing
    if (field.ping !== ping) { ping = field.ping; for (let i = 0; i < 7; i++) { vel[i] += 0.5 + i * 0.12; glow[i] = 1; } }
    const p = field.p, q = field.q, stage = field.stage, story = stage === "case", day = stage === "day";
    if (stage !== shown) {
      // Every change of scene is one glide from wherever the camera is now.
      shown = stage; since = still || fresh ? 9 : 0; Object.assign(from, cam); tops.forEach((v, i) => (was[i] = v));
    }
    since += dt; fresh = false;
    const m = smooth(clamp(since / 1.5));
    if (stage === "dusk") for (const k of KEYS) goal[k] = lerp(far[k], end[k], smooth(field.dusk));
    else if (day) { Object.assign(goal, noon); near += (cx(field.pick) - near) * (still ? 1 : 1 - Math.exp(-dt * 3.2)); goal.x = near * (tall ? 0.8 : 0.28); if (tall) goal.py = lerp(noon.py, -0.3, smooth(clamp(field.rise * 2 - 1))); }
    else if (story) for (const k of KEYS) goal[k] = lerp(low[k], high[k], k === "night" ? smooth(clamp((q - 0.1) / 0.6)) : smooth(q));
    else {
      const j = Math.max(0, Math.min(shots.length - 2, shots.findIndex((s) => s.at > p) - 1 < 0 ? (p >= 1 ? shots.length - 2 : 0) : shots.findIndex((s) => s.at > p) - 1));
      const a = shots[j], b = shots[j + 1], pa = shots[j - 1] ?? a, nb = shots[j + 2] ?? b, t = clamp((p - a.at) / (b.at - a.at));
      // Hermite curve through the shots, so the camera never stops or jerks between them.
      const curve = (k: keyof Shot) => {
        const h = b.at - a.at, m0 = j ? ((b[k] - pa[k]) / (b.at - pa.at)) * h : 0, m1 = nb === b ? 0 : ((nb[k] - a[k]) / (nb.at - a.at)) * h, t2 = t * t, t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * m1;
      };
      for (const k of ["x", "y", "z", "px", "py", "sun", "day"] as const) goal[k] = curve(k);
      goal.f = 1.7; goal.yaw = goal.night = goal.pale = 0; goal.white = smooth(clamp((p - 0.69) / 0.115)); goal.day = clamp(goal.day);
      goal.sx = lerp(tall ? 0.1 : 0.122, 0, smooth(clamp(p / 0.6)));
    }
    for (const k of KEYS) cam[k] = m >= 1 ? goal[k] : lerp(from[k], goal[k], m);
    const e = 1 - Math.exp(-dt * 3), loose = still ? 0 : stage === "dusk" ? 1 : story || day ? 0.6 : 1 - smooth(clamp((p - 0.3) / 0.25));
    ax += (mx - ax) * e; ay += (my - ay) * e;
    const ox = (ax * 0.55 + (phone ? Math.sin(clock * 0.22) * 0.3 : 0)) * loose, oy = -ay * 0.16 * loose + Math.sin(clock * 0.6) * 0.012;
    const yaw = cam.yaw - (ox / Math.max(4, cam.z)) * 0.85, cs = Math.cos(yaw), sn = Math.sin(yaw);
    for (let i = 0; i < 7; i++) {
      const go = still ? 1 : smooth(clamp((age - 0.15 - i * 0.13) / 1.9));
      if (!still && rise[i] < 0.02 && go >= 0.02) rings[i % 5] = [cx(i), 0.5, 0, 0.7];
      rise[i] = go;
      const want = i === hover && !story && loose > 0.5 ? 0.34 : 0;
      vel[i] += ((want - lift[i]) * 60 - vel[i] * 9) * dt; lift[i] += vel[i] * dt; glow[i] += ((i === hover ? 0.55 : 0) - glow[i]) * (1 - Math.exp(-dt * 5));
      const on = i === field.pick;
      const top = story ? lerp(-0.4, example.steps[i].h, smooth(clamp(q * 7.4 - i + (i ? 0 : 1))))
        : day ? lerp(-0.4, (tall ? 0.35 + 0.8 * clamp(field.rise * 2 - 1) : 1.5) + i * 0.16, smooth(clamp(field.rise * 4 - i * 0.16))) + pop[i] * (tall ? 1.1 + 1.6 * smooth(clamp(field.rise * 2 - 1)) : 2.5)
        : lerp(-0.4, tall ? 4.7 : 4.3, rise[i]);
      pop[i] += ((on ? smooth(clamp(field.rise * 4 - i * 0.16)) : 0) - pop[i]) * (still ? 1 : 1 - Math.exp(-dt * 4));
      tops[i] = lerp(was[i], top, m);
      B.set([cx(i), BARS[i] * 0.1, tops[i] + lift[i], story ? Math.max(0, 1 - Math.abs(q * 7.4 - i - 0.7)) * 0.6 : day ? pop[i] * 0.9 : glow[i]], i * 4);
    }
    rings.forEach((r, i) => { r[2] += dt; if (r[2] > 5) r[3] = 0; P.set(r, i * 4); });
    const sx = cam.sx, l = Math.hypot(sx, cam.sun, 1);
    gl.uniform2f(U.uR, canvas.width, canvas.height); gl.uniform2f(U.uPan, cam.px, cam.py); gl.uniform1f(U.uT, clock); gl.uniform1f(U.uF, cam.f);
    gl.uniform1f(U.uDay, cam.day); gl.uniform1f(U.uWhite, cam.white); gl.uniform1f(U.uPale, cam.pale); gl.uniform1f(U.uNight, cam.night);
    gl.uniform3f(U.uC, cam.x + ox, cam.y + oy, cam.z); gl.uniform3f(U.uS, sx / l, cam.sun / l, -1 / l);
    gl.uniformMatrix3fv(U.uM, false, [cs, 0, -sn, 0, 1, 0, -sn, 0, -cs]);
    gl.uniform4fv(U.uB, B); gl.uniform4fv(U.uP, P);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0, last = performance.now(), live = true, sum = 0, n = 0;
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    if (!ready && !boot()) { last = t; return; }
    const ms = t - last; last = t; draw(Math.min(0.05, ms / 1000));
    if (still) { cancelAnimationFrame(raf); return; }
    // Slow device: draw fewer pixels rather than fewer frames.
    if (age > 1.2 && ms < 250) { sum += ms; if (++n === 24) { const avg = sum / n; sum = n = 0; if (avg > 21 && scale > 0.55) { scale = Math.max(0.55, scale * 0.82); size(); } } }
  };
  raf = requestAnimationFrame(frame);
  const redraw = () => { if (still && ready) { fresh = true; draw(0); draw(0); } };
  addEventListener("resize", redraw);
  return {
    /** Reduced motion: draw one still of the current scene. */
    still() { redraw(); },
    /** Stop drawing while opaque sections cover the canvas. */
    play(on: boolean) { if (on === live) return; live = on; fresh = on; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() {
      cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerdown", press); removeEventListener("resize", layout); removeEventListener("resize", redraw);
      document.removeEventListener("input", type);
    },
  };
}
