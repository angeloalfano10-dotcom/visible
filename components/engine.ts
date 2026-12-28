import { BoxGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, DoubleSide, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer } from "three";
import cyprus from "@/lib/cyprus.json";
import { BARS, field } from "@/lib/bars";

/**
 * The logo's seven bars, as seven slabs that turn to face the pointer. Scrolling breaks them
 * into thousands of splinters, which regroup into each scene:
 * 0 the logo, 1 ten search results, 2 one answer, 3 Cyprus, 4 the logo again.
 * Splinter positions are computed on the GPU. The CPU only sends a few uniforms.
 */
const vert = /* glsl */ `
attribute vec3 aSlab; attribute vec4 aRow; attribute vec4 aAns; attribute vec4 aMap; attribute vec4 aRnd;
uniform float uT,uS,uPing; uniform vec2 uM; uniform vec4 uMono; uniform vec4 uPanel; uniform vec4 uMapT; uniform float uBx[7]; uniform float uBw[7];
varying vec3 vC; varying float vA;
const vec3 OBS=vec3(.039,.051,.063), ALA=vec3(.961,.957,.941), COP=vec3(.722,.365,.196), DEEP=vec3(.085,.135,.17);
float g(float x,float s){return exp(-x*x/(s*s));}
void slab(out vec3 p,out vec3 s,out vec3 c,out float a){
  int i=int(aSlab.x+.5); float w=uBw[i],h=uMono.y;
  p=vec3(uBx[i]+aSlab.y*w,uMono.x+aSlab.z*h,0.); s=vec3(.034,h*.05,.05);
  c=ALA*mix(.62,.97,aSlab.z); a=1.;
}
void state(int n,out vec3 p,out vec3 s,out vec3 c,out float a){
  if(n==0||n>=4){slab(p,s,c,a);return;}
  if(n==1){ p=vec3(aRow.xy*uPanel.z+uPanel.xy,0.); s=vec3(aRow.zw*uPanel.z,.03);
    float scan=g(aRow.y-3.9+mod(uT*1.5,7.8),.3); c=mix(ALA*(aRow.w>.12?.95:.42),ALA,scan); a=1.; return; }
  if(n==2){ p=vec3(aAns.xy*uPanel.z+uPanel.xy,0.); s=vec3(aAns.zw*uPanel.z,.03); bool cop=aRnd.w>1.5;
    c=cop?COP*1.2:ALA*.86; a=1.; if(aAns.w<.001){p=vec3(p.x+aRnd.x*2.-1.,-9.-aRnd.y*4.,aRnd.z*3.);s=vec3(.0);} else s.y*=cop?1.15:(.86+.14*sin(uT*1.6+aAns.x*3.)); return; }
  // Cyprus. aMap = x, z, height, kind (0 water, 1 land, 2 Limassol)
  p=vec3(aMap.x,0.,aMap.y); vec2 lim=vec2(-1.485,2.08); float r=distance(p.xz,lim);
  float ring=g(r-mod(uT*1.3,9.),.16)*smoothstep(8.,0.,r); float ping=g(r-uPing*9.,.4)*(1.-uPing);
  float h=aMap.z; 
  if(aMap.w<.5){h=.02+.05*max(0.,sin(p.x*2.+uT)+sin(p.z*2.6-uT*.7)); c=DEEP*1.15; a=.75*smoothstep(6.6,3.,length(p.xz*vec2(.8,1.)));}
  else {h+=ring*.22+ping*.55+g(distance(p.xz+uMapT.xy,uM),.7)*.45; c=mix(ALA*.34,ALA,clamp(h*1.25+ring*.5,0.,1.)); c=mix(c,COP*1.2,clamp(ring*.55+ping,0.,1.)); a=1.;}
  s=vec3(.034,h,.034);
  if(aMap.w>1.5){s=vec3(.036,aMap.z*(.94+.06*sin(uT*2.+aRnd.x*6.)),.036);c=COP*1.22;}
  p.y=s.y*.5; p*=uMapT.z; s*=uMapT.z; p.xz+=uMapT.xy;
}
void main(){
  float f=clamp(uS,0.,4.); int n=int(floor(min(f,3.999))); float t=f-float(n);
  float e=clamp((t-aRnd.x*.45)/.55,0.,1.); e=e*e*(3.-2.*e);
  vec3 p0,s0,c0,p1,s1,c1; float a0,a1;
  state(n,p0,s0,c0,a0); state(n+1,p1,s1,c1,a1);
  float arc=sin(e*3.14159);
  vec3 p=mix(p0,p1,e)+arc*vec3((aRnd.y-.5)*1.1,(aRnd.z-.4)*1.2,(aRnd.x-.3)*1.6);
  vec3 s=mix(s0,s1,e); s.y=mix(s.y,max(s.y,.28),arc*.6);
  vC=mix(c0,c1,e); vA=mix(a0,a1,e);
  float shade=normal.y>.5?1.15:abs(normal.x)>.5?.5:1.;
  vC*=shade; vC=mix(OBS,vC,vA);
  gl_Position=projectionMatrix*viewMatrix*vec4(p+position*s,1.);
  if(vA<.012||s.y<.0005||uS<.012||uS>3.985) gl_Position=vec4(2.,2.,2.,1.);
}`;
const frag = `varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }`;

const mVert = /* glsl */ `
attribute float aI; uniform vec4 uMono; uniform float uS,uBx[7],uBw[7],uA[7],uUp[7];
varying vec3 vN,vP,vL; varying vec2 vU; varying float vRef,vW;
void main(){
  float ref=step(6.5,aI); int i=int(aI-ref*7.+.5); float w=uBw[i],h=uMono.y*uUp[i],a=uA[i],c=cos(a),s=sin(a);
  vec3 q=vec3(position.x*w,(position.y+.5)*h,position.z*max(.07,w*.2));
  mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
  vL=normal; vN=R*normal; vU=vec2(position.x+.5,position.y+.5); vRef=ref; vW=w; q=R*q;
  vec3 p=vec3(uBx[i]+q.x,uMono.x+(ref>.5?-q.y-.05:q.y),q.z); vP=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  if(h<.004||(uS>.012&&uS<3.985)) gl_Position=vec4(2.,2.,2.,1.);
}`;
// Alabaster on the face, copper on the back, lit by one lamp that follows the pointer.
const mFrag = /* glsl */ `
uniform vec2 uLamp; uniform vec4 uMono; varying vec3 vN,vP,vL; varying vec2 vU; varying float vRef,vW;
void main(){
  vec3 n=normalize(vN), v=normalize(cameraPosition-vP), l=normalize(vec3(uLamp,5.)-vP), h=normalize(l+v);
  float back=step(vL.z,-.5), side=step(.5,abs(vL.x));
  vec3 base=back>.5?vec3(.78,.375,.185):vec3(.961,.957,.941);
  float d=max(0.,dot(n,l)), spec=pow(max(0.,dot(n,h)),42.);
  float fall=1./(1.+dot(vP.xy-uLamp,vP.xy-uLamp)*.018);
  vec3 c=base*(.26+.7*d*mix(.66,1.,fall))+base*spec*.06;
  c*=mix(.72,1.,smoothstep(0.,.75,vU.y));
  if(side>.5) c=vec3(.961,.957,.941)*(.07+.3*d);
  // A fine lit bevel keeps the edges crisp when a slab turns.
  float e=min(vU.x,1.-vU.x)*vW; if(side<.5) c+=base*.12*smoothstep(.022,.0,e)*abs(n.x);
  if(vRef>.5){ float f=clamp(1.-(uMono.x-vP.y)/(uMono.y*.2),0.,1.); c=mix(vec3(.039,.051,.063),c,f*f*.2); }
  gl_FragColor=vec4(min(c,vec3(1.)),1.);
}`;

export function start(host: HTMLElement, canvas: HTMLCanvasElement, still: boolean) {
  const small = innerWidth < 800;
  const N = small ? 4200 : 8200;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x0a0d10);
  const scene = new Scene();
  const cam = new PerspectiveCamera(38, 1, 0.1, 80);
  let seed = 9;
  const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  const slab = new Float32Array(N * 3), row = new Float32Array(N * 4), ans = new Float32Array(N * 4), map = new Float32Array(N * 4), rnd = new Float32Array(N * 4);
  const total = BARS.reduce((a, b) => a + b, 0);
  const land = cyprus.length / 2, landN = Math.min(land, Math.floor(N * 0.62)), stride = land / landN;
  const words = (len: number, slot: number) => { const k = (slot * 7 + len * 13) % 11; return k; };
  const per = Math.floor(N / 10), ansN = Math.floor(N * 0.46), lines = 6;
  for (let i = 0; i < N; i++) {
    let pick = R() * total, bar = 0;
    while (bar < 6 && pick > BARS[bar]) pick -= BARS[bar++];
    slab.set([bar, R() - 0.5, R()], i * 3);
    // Ten results, each a title and two lines, set in "words" of thin bars.
    const r = Math.min(9, Math.floor(i / per)), j = (i % per) / per, kind = j < 0.24 ? 0 : j < 0.62 ? 1 : 2;
    const u = kind === 0 ? j / 0.24 : kind === 1 ? (j - 0.24) / 0.38 : (j - 0.62) / 0.38;
    const len = kind === 0 ? 4 + ((r * 37) % 23) / 10 : kind === 1 ? 9.2 : 5.5 + ((r * 53) % 31) / 10;
    const x = u * len, word = Math.floor(x / 0.62), gap = x / 0.62 - word > 0.72 + (words(word, r) % 3) * 0.06;
    row.set([x - 4.6, 3.55 - r * 0.79 - [0, 0.24, 0.39][kind], gap ? 0 : kind === 0 ? 0.021 : 0.014, gap ? 0 : kind === 0 ? 0.17 : 0.07], i * 4);
    const q = Math.floor(R() * N);
    let flag = R() * 0.99;
    if (q < ansN) {
      const l = q % lines, y = Math.floor(q / lines) / (ansN / lines), ln = [8.8, 9.2, 8.4, 9, 8.7, 4.6][l], ax = y * ln;
      const aw = Math.floor((ax + l * 0.31) / 0.86), g = (ax + l * 0.31) / 0.86 - aw > 0.8;
      const brand = l === 1 && ax > 1.05 && ax < 4.1;
      ans.set([ax - 4.6, 1.75 - l * 0.66, g && !brand ? 0 : 0.022, g && !brand ? 0 : 0.3], i * 4);
      if (brand) flag = 1.6 + R() * 0.3;
    }
    if (i < landN) {
      const k = Math.floor(i * stride) * 2, X = cyprus[k] / 1000, Y = cyprus[k + 1] / 1000;
      const tro = Math.exp(-((X + 0.437) ** 2 / 0.05 + (Y + 0.165) ** 2 / 0.012)), kyr = Math.exp(-((Y - 0.2 - 0.18 * Math.max(0, X)) ** 2) / 0.0011) * (X > -0.42 ? 1 : 0);
      const lim = (X + 0.297) ** 2 + (Y + 0.405) ** 2 < 0.0007;
      map.set([X * 5, -Y * 5, lim ? 0.95 + R() * 0.5 : 0.05 + R() * 0.05 + tro * (0.55 + R() * 0.2) + kyr * (0.2 + R() * 0.12), lim ? 2 : 1], i * 4);
    } else map.set([(R() - 0.5) * 17, (R() - 0.5) * 12, 0, 0], i * 4);
    rnd.set([R(), R(), R(), flag], i * 4);
  }
  const box = new BoxGeometry(1, 1, 1);
  const make = (count: number, attrs: Record<string, [Float32Array, number]>) => {
    const geo = new InstancedBufferGeometry();
    geo.index = box.index; geo.setAttribute("position", box.getAttribute("position")); geo.setAttribute("normal", box.getAttribute("normal"));
    for (const [k, [a, n]] of Object.entries(attrs)) geo.setAttribute(k, new InstancedBufferAttribute(a, n));
    geo.instanceCount = count;
    return geo;
  };
  const mono = new Vector4(0, 4, 0, 0), up = new Float32Array(7), turn = new Float32Array(7), bx = new Float32Array(7), bw = new Float32Array(7);
  const u = { uT: { value: 0 }, uS: { value: 0 }, uPing: { value: 1 }, uA: { value: turn }, uUp: { value: up }, uLamp: { value: new Vector2(-3, 4) }, uM: { value: new Vector2(99, 99) }, uMono: { value: mono }, uPanel: { value: new Vector4(2.5, 0, 1, 0) }, uMapT: { value: new Vector4(2, 0, 1, 0) }, uBx: { value: bx }, uBw: { value: bw } };
  const mesh = new Mesh(make(N, { aSlab: [slab, 3], aRow: [row, 4], aAns: [ans, 4], aMap: [map, 4], aRnd: [rnd, 4] }), new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u }));
  const mGeo = make(14, { aI: [Float32Array.from({ length: 14 }, (_, i) => i), 1] }); // seven slabs, then their reflections
  const seven = new Mesh(mGeo, new ShaderMaterial({ vertexShader: mVert, fragmentShader: mFrag, side: DoubleSide, uniforms: u }));
  mesh.frustumCulled = seven.frustumCulled = false;
  scene.add(mesh, seven);

  let wide = true, W = 0, H = 0;
  const X = [0, 6.5, 13.5, 21.5, 30.5, 40.5, 52], BW = BARS.map((b) => b * 1.2);
  // Where the logo stands, in pixels: across the hero, then beside the contact form.
  let unit = 1, boxes: number[][] = [], at = -1, stage = [0, 0, 0, 0];
  const place = (k: number) => {
    if (k === at) return;
    at = k; stage = boxes[Math.max(0, k)];
    const [x, y, w, h] = stage;
    mono.set((H / 2 - y - h) * unit, h * unit, 0, 0);
    for (let i = 0; i < 7; i++) { bw[i] = (BW[i] / 60.5) * w * unit; bx[i] = (x + (X[i] / 60.5) * w - W / 2) * unit + bw[i] / 2; }
  };
  const layout = () => {
    // Phones resize the viewport as the address bar hides; ignore that jitter.
    if (innerWidth === W && Math.abs(innerHeight - H) < 130 && W) return;
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    wide = W > 900;
    const half = Math.tan((19 * Math.PI) / 180) * 14.5 * cam.aspect; // half the visible width at the seven bars
    unit = (2 * Math.tan((19 * Math.PI) / 180) * 13) / H;
    const el = document.querySelector<HTMLElement>(".hero .markbox")?.getBoundingClientRect();
    boxes = [
      el ? [el.left, el.top + scrollY, el.width, el.height] : [W * 0.05, H * 0.12, W * 0.9, H * 0.5],
      wide ? [W * 0.56, H * 0.2, W * 0.38, H * 0.56] : [W * 0.06, H * 0.34, W * 0.88, H * 0.34],
    ];
    place(-1);
    const ps = wide ? (half * 0.82) / 9.4 : (half * 1.75) / 9.4;
    u.uPanel.value.set(wide ? half * 0.42 : 0.05, wide ? 0 : -1.9, ps, 0);
    u.uMapT.value.set(0, wide ? 0.4 : -1.6, wide ? (half * 0.92) / 9.5 : (half * 1.8) / 9.5, 0);
  };
  layout();

  const ptr = new Vector2(9, 9), want = new Vector2(99, 99), ray = new Vector3(), look = new Vector3(), pos = new Vector3(), drift = new Vector2();
  // Each slab is a spring. `goal` counts half turns: odd shows the copper back.
  const vel = new Float32Array(7), goal = new Float32Array(7), wait = new Float32Array(7);
  let hover = -1, quiet = 3, idle = 6, key = 0, age = 0;
  up.fill(1); // the page has already drawn the bars at full height
  const barAt = (cx: number, cy: number) => {
    const [x, y, w, h] = stage;
    if (cy < y - 20 || cy > y + h + 20 || (s > 0.012 && s < 3.985)) return -1;
    return X.findIndex((v, i) => { const gap = i < 6 ? (X[i + 1] - v - BW[i]) / 2 : 1; const u = ((cx - x) / w) * 60.5; return u >= v - (i ? (v - X[i - 1] - BW[i - 1]) / 2 : 2) && u < v + BW[i] + gap; });
  };
  const wave = (from: number) => { for (let i = 0; i < 7; i++) wait[i] = 0.001 + Math.abs(i - from) * 0.075; };
  const press = (e: PointerEvent) => {
    if ((e.target as Element).closest?.("a,button,input,textarea,label")) return;
    const i = barAt(e.clientX, e.clientY); if (i >= 0) { quiet = 0; wave(i); }
  };
  // Typing a web address plays the bars, one per character.
  const type = (e: Event) => { if ((e.target as HTMLElement).id && (e.target as HTMLInputElement).name === "audit") { wait[key++ % 7] = 0.001; quiet = 0; } };
  addEventListener("pointerdown", press, { passive: true });
  document.addEventListener("input", type);
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") ptr.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("resize", layout);

  // Camera for each state: position, then the point it looks at.
  const shots = () => wide
    ? [[0, 0, 13, 0, 0, 0], [0, 0, 13.4, 0, 0, 0], [0, 0, 13.2, 0, 0, 0], [0, 8.4, 9.6, 0, -0.3, 0.2], [0, 0, 13, 0, 0, 0]]
    : [[0, 0, 13, 0, 0, 0], [0, 0, 13.4, 0, 0, 0], [0, 0, 12.8, 0, 0, 0], [0, 10, 9, 0, -0.2, 1.6], [0, 0, 13, 0, 0, 0]];
  let raf = 0, last = performance.now(), s = field.state, ping = field.ping, live = true, slow = 0, dpr = renderer.getPixelRatio();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    // Step the resolution down on machines that cannot keep up.
    slow = now - last > 30 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 45 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.75); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); slow = 0; }
    last = now;
    draw(dt);
  };
  const play = (dt: number) => {
    age += dt; quiet += dt;
    const now = Math.abs(ptr.x) <= 1 ? barAt(((ptr.x + 1) / 2) * W, ((1 - ptr.y) / 2) * H) : -1;
    if (now !== hover) { hover = now; quiet = 0; }
    // Left alone, one bar at a time turns copper.
    if (quiet > 3.4) { quiet = 1; idle = (idle + 3) % 7; }
    const lit = hover >= 0 ? hover : quiet > 1 && quiet < 2.9 && age > 4 ? idle : -1;
    const px = Math.abs(ptr.x) <= 1 ? drift.x * W * 0.5 * unit : Math.sin(u.uT.value * 0.4) * 5;
    for (let i = 0; i < 7; i++) {
      if (wait[i] > 0 && (wait[i] -= dt) <= 0) goal[i] += 2;
      const face = Math.atan((px - bx[i]) / 9) * 0.8;
      const aim = -goal[i] * Math.PI + (i === lit ? -Math.PI : 0) + face * Math.min(1, age);
      vel[i] += ((aim - turn[i]) * 46 - vel[i] * 9.5) * dt;
      turn[i] += vel[i] * dt;
    }
  };
  const draw = (dt: number) => {
    const ease = (r: number) => 1 - Math.exp(-dt * r);
    u.uT.value += still ? 0 : dt;
    s += (field.state - s) * (Math.abs(field.state - s) > 1.2 ? 1 : ease(9));
    if (still) s = field.state;
    u.uS.value = s;
    place(s > 2 ? 1 : 0);
    if (!still) play(dt);
    if (field.ping !== ping) { ping = field.ping; u.uPing.value = 0; wave(0); }
    u.uPing.value = Math.min(1, u.uPing.value + dt * 0.75);
    const sh = shots(), n = Math.min(3, Math.floor(s)), t = s - n, k = t * t * (3 - 2 * t), A = sh[n], B = sh[n + 1];
    const m = (i: number) => A[i] + (B[i] - A[i]) * k;
    if (!still && Math.abs(ptr.x) <= 1) drift.lerp(ptr, ease(2.2));
    pos.set(m(0) + drift.x * 0.55, m(1) + drift.y * 0.22, m(2)); look.set(m(3) + drift.x * 0.12, m(4), m(5));
    if (!still) u.uLamp.value.lerp(ray.set(drift.x * W * 0.5 * unit, drift.y * H * 0.5 * unit + 1.5, 0) as unknown as Vector2, ease(4));
    // Slide the finished picture sideways, not the island, so its bars stay upright.
    const aside = wide ? Math.max(0, 1 - Math.abs(s - 3)) * 0.235 : 0;
    if (aside > 0.001) cam.setViewOffset(W, H, -W * aside, 0, W, H); else if (cam.view) cam.clearViewOffset();
    cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld();
    if (Math.abs(ptr.x) <= 1 && !still) {
      ray.set(ptr.x, ptr.y, 0.5).unproject(cam).sub(cam.position).normalize();
      const d = -cam.position.y / ray.y;
      if (ray.y < 0 && d < 30) want.set(cam.position.x + ray.x * d, cam.position.z + ray.z * d); else want.set(99, 99);
      if (u.uM.value.x > 50 || want.x > 50) u.uM.value.copy(want); else u.uM.value.lerp(want, ease(7));
    }
    renderer.render(scene, cam);
  };
  host.classList.add("on");
  let onScroll: (() => void) | null = null;
  if (still) { draw(0.016); onScroll = () => draw(0.016); addEventListener("scroll", onScroll, { passive: true }); }
  else raf = requestAnimationFrame(frame);

  return {
    /** Stop drawing while opaque sections cover the canvas. */
    play(on: boolean) {
      if (still || on === live) return;
      live = on; cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
    stop() {
      cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerdown", press); document.removeEventListener("input", type); removeEventListener("resize", layout);
      if (onScroll) removeEventListener("scroll", onScroll);
      mesh.geometry.dispose(); mGeo.dispose(); box.dispose(); renderer.dispose();
    },
  };
}
