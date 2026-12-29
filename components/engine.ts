import { BARS, field } from "@/lib/bars";

/**
 * The logo's seven bars as solid slabs. They turn to face the pointer, and the one it touches
 * shows its alabaster back. Scrolling out of the hero widens them until they join into the next page.
 */
const vert = `
attribute vec3 p,n; uniform vec4 uBar; uniform vec2 uView; uniform float uA,uRef;
varying vec3 vN,vP,vL; varying vec2 vU;
void main(){
  float c=cos(uA),s=sin(uA); mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
  vec3 q=R*vec3(p.x*uBar.y,(p.y+.5)*uBar.w,p.z*clamp(uBar.y*.2,.07,.4));
  vL=n; vN=R*n; vU=vec2(p.x+.5,p.y+.5);
  vP=vec3(uBar.x+q.x,uBar.z+(uRef>.5?-q.y-.05:q.y),q.z);
  float w=13.-vP.z; gl_Position=vec4(vP.x*13./uView.x,vP.y*13./uView.y,(w*35.-300.)/25.,w);
}`;
// One copper light sits behind everything. Each slab bends it like fluted glass; the back is solid alabaster.
const LIGHT = `
uniform vec2 uLamp,uMid; uniform float uT;
float g(vec2 d,float s){return exp(-dot(d,d)/(s*s));}
float glow(vec2 q){
  vec2 c=vec2(uMid.x*.7+uLamp.x*.62+sin(uT*.23)*.8+1.1,uMid.y-.5+uLamp.y*.16+sin(uT*.31)*.4);
  return g(q-c,3.1)+.55*g(q-vec2(c.x*-.45+uMid.x-1.6,uMid.y-1.9),2.5)+.3*g(q-vec2(uMid.x+5.2,uMid.y+1.6),2.4);
}
vec3 ramp(float l){
  vec3 c=mix(vec3(.05,.062,.075),vec3(.36,.135,.06),smoothstep(.02,.38,l));
  c=mix(c,vec3(.80,.37,.18),smoothstep(.3,.78,l)); return mix(c,vec3(1.,.86,.73),smoothstep(.78,1.2,l));
}`;
const frag = `
precision highp float; uniform vec4 uBar; uniform float uRef,uFlat;
varying vec3 vN,vP,vL; varying vec2 vU; ${LIGHT}
void main(){
  vec3 ala=vec3(.96078,.95686,.94118), n=normalize(vN), v=normalize(vec3(0.,0.,13.)-vP), l=normalize(vec3(uLamp,5.)-vP), h=normalize(l+v);
  float back=step(vL.z,-.5), side=step(.5,abs(vL.x)), u=vU.x*2.-1., px=.02/max(uBar.y,.02);
  float y=uRef>.5?2.*uBar.z-.05-vP.y:vP.y, spec=pow(max(0.,dot(n,h)),60.);
  vec2 q=vec2(uBar.x+u*(.55+.75*u*u)*uBar.y+n.x*2.4,y);
  float li=glow(q);
  vec3 c=ramp(li)*mix(.42,1.,smoothstep(-1.,.3,u))*mix(1.,.62,smoothstep(.72,1.,u));
  c+=vec3(1.,.80,.64)*smoothstep(px*2.2,0.,1.-abs(u))*(.16+.75*li);
  c+=vec3(1.,.93,.86)*smoothstep(.992,1.,vU.y)*.35+vec3(1.,.55,.32)*spec*.14;
  c*=mix(.55,1.,smoothstep(0.,.5,vU.y));
  if(back>.5) c=ala*(.55+.45*max(0.,dot(n,l)))*mix(.8,1.,vU.y)+spec*.05;
  if(side>.5) c=ramp(li*1.15)*.75+.03;
  if(uRef>.5){ float f=clamp(1.-(uBar.z-vP.y)/(uBar.w*.34),0.,1.); c=mix(ramp(glow(vP.xy)*.3)*.8,c,f*f*.42*(1.-uFlat)); }
  else c=mix(c,ala,uFlat);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/120.*(1.-uFlat);
  gl_FragColor=vec4(min(c,vec3(1.)),1.);
}`;
const hazeVert = `attribute vec3 p; uniform vec2 uView; varying vec2 w; void main(){ w=p.xy*2.*uView; gl_Position=vec4(p.xy*2.,.9999,1.); }`;
const hazeFrag = `precision highp float; varying vec2 w; ${LIGHT}
void main(){ vec3 c=mix(vec3(.03922,.05098,.06275),ramp(min(glow(w),.62)),.24); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/110.; gl_FragColor=vec4(c,1.); }`;
const SLOT = [0, 6.5, 13.5, 21.5, 30.5, 40.5, 52], SUM = BARS.reduce((a, b) => a + b);
const EDGE = BARS.map((_, i) => BARS.slice(0, i).reduce((a, b) => a + b, 0) / SUM);
const clamp = (v: number) => Math.max(0, Math.min(1, v)), smooth = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);

function cube() {
  const out: number[] = [];
  for (const axis of [0, 1, 2]) for (const s of [-1, 1]) {
    const a = (axis + 1) % 3, b = (axis + 2) % 3;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[axis] = s / 2; p[a] = i / 2; p[b] = j / 2; n[axis] = s;
      out.push(...p, ...n);
    }
  }
  return new Float32Array(out);
}

export function start(host: HTMLElement, canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("No WebGL");
  const program = (vs: string, fs: string) => {
    const pr = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.bindAttribLocation(pr, 0, "p"); gl.bindAttribLocation(pr, 1, "n"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "Shader failed");
    const U = (n: string) => gl.getUniformLocation(pr, n);
    return { pr, view: U("uView"), lamp: U("uLamp"), mid: U("uMid"), t: U("uT"), bar: U("uBar"), a: U("uA"), ref: U("uRef"), flat: U("uFlat") };
  };
  const slab = program(vert, frag), haze = program(hazeVert, hazeFrag);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cube(), gl.STATIC_DRAW);
  for (const [a, at] of [[0, 0], [1, 12]]) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, at); }
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0.03922, 0.05098, 0.06275, 1);

  let W = 0, H = 0, unit = 1, boxes: number[][] = [], stage = [0, 0, 1, 1], hero = true, grow = 0;
  const layout = () => {
    // Phones resize the viewport as the address bar hides; ignore that jitter.
    if (innerWidth === W && Math.abs(innerHeight - H) < 130 && W) return;
    W = innerWidth; H = innerHeight;
    const d = Math.min(devicePixelRatio, 1.75);
    canvas.width = W * d; canvas.height = H * d; gl.viewport(0, 0, canvas.width, canvas.height);
    unit = (2 * Math.tan((19 * Math.PI) / 180) * 13) / H;
    const el = document.querySelector<HTMLElement>(".hero .markbox")?.getBoundingClientRect(), wide = W > 900;
    boxes = [el ? [el.left, el.top + scrollY, el.width, el.height] : [W * 0.05, H * 0.12, W * 0.9, H * 0.5], wide ? [W * 0.56, H * 0.2, W * 0.38, H * 0.56] : [W * 0.06, H * 0.34, W * 0.88, H * 0.34]];
  };
  layout();

  // Each slab is a spring. `goal` counts half turns: odd shows the alabaster back.
  const turn = new Float32Array(7), vel = new Float32Array(7), goal = new Float32Array(7), wait = new Float32Array(7);
  let mx = -1, my = -1, aim = 0, lx = -3, ly = 4, hover = -1, quiet = 3, idle = 6, key = 0, age = 0, clock = 0, ping = field.ping;
  const barAt = (x: number, y: number) => {
    if (mx < 0 || grow > 0.02 || y < stage[1] - 20 || y > stage[1] + stage[3] + 20) return -1;
    const u = ((x - stage[0]) / stage[2]) * 60.5;
    return SLOT.findIndex((v, i) => u >= v - (i ? (v - SLOT[i - 1] - BARS[i - 1] * 1.2) / 2 : 2) && u < v + BARS[i] * 1.2 + (i < 6 ? (SLOT[i + 1] - v - BARS[i] * 1.2) / 2 : 1));
  };
  const wave = (from: number) => { for (let i = 0; i < 7; i++) wait[i] = 0.001 + Math.abs(i - from) * 0.075; };
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; } };
  const press = (e: PointerEvent) => {
    if ((e.target as Element).closest?.("a,button,input,textarea,label")) return;
    const keep = mx; mx = 0; const i = barAt(e.clientX, e.clientY); mx = keep;
    if (i >= 0) { quiet = 0; wave(i); }
  };
  // Typing a web address plays the bars, one per character.
  const type = (e: Event) => { if ((e.target as HTMLInputElement).name === "audit") { wait[key++ % 7] = 0.001; quiet = 0; } };
  addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", press, { passive: true });
  addEventListener("resize", layout); document.addEventListener("input", type);

  const draw = (dt: number) => {
    hero = scrollY < H * 2.4; stage = boxes[hero ? 0 : 1];
    grow = hero && !still ? clamp((scrollY / H - 0.09) / 0.42) : 0;
    clock += dt; age += dt; quiet += dt;
    if (field.ping !== ping) { ping = field.ping; wave(0); }
    const now = barAt(mx, my);
    if (now !== hover) { hover = now; quiet = 0; }
    // Left alone, one bar at a time turns.
    if (quiet > 3.4) { quiet = 1; idle = (idle + 3) % 7; }
    const lit = grow > 0.02 ? -1 : hover >= 0 ? hover : quiet > 1 && quiet < 2.9 && age > 3 ? idle : -1;
    const want = mx >= 0 ? (mx - W / 2) * unit : Math.sin(clock * 0.4) * 5, ease = 1 - Math.exp(-dt * 4);
    aim += (want - aim) * ease; lx += (want - lx) * ease; ly += ((my >= 0 ? (H / 2 - my) * unit + 1.5 : 3) - ly) * ease;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const [x, y, w, h] = stage;
    for (const s of [haze, slab]) {
      gl.useProgram(s.pr); gl.uniform2f(s.view, (W / 2) * unit, (H / 2) * unit); gl.uniform2f(s.lamp, lx, ly); gl.uniform1f(s.t, clock);
      gl.uniform2f(s.mid, (x + w / 2 - W / 2) * unit, (H / 2 - y - h / 2) * unit);
      // The cube's front face, stretched over the screen, is the backdrop.
      if (s === haze) gl.drawArrays(gl.TRIANGLES, 30, 6);
    }
    for (let i = 0; i < 7; i++) {
      const k = clamp(grow * 1.42 - (6 - i) * 0.07), tall = smooth(clamp(k * 1.7)), full = smooth(clamp((k - 0.22) / 0.78));
      const slotX = x + (SLOT[i] / 60.5) * w, slotW = ((BARS[i] * 1.2) / 60.5) * w;
      const left = slotX + (EDGE[i] * W - 2 - slotX) * full, wide = slotW + ((BARS[i] / SUM) * W + 4 - slotW) * full;
      const top = y + (-24 - y) * tall, foot = y + h + (H + 24 - y - h) * tall;
      if (!still) {
        if (wait[i] > 0 && (wait[i] -= dt) <= 0) goal[i] += 2;
        const cx = (slotX + slotW / 2 - W / 2) * unit, face = Math.atan((aim - cx) / 9) * 0.8 * Math.min(1, age) * (1 - smooth(clamp(k * 2.4)));
        const to = -goal[i] * Math.PI + (i === lit ? -Math.PI : 0) + face;
        // Two half steps keep the spring steady on slow frames.
        for (let n = 0; n < 2; n++) { vel[i] += ((to - turn[i]) * 46 - vel[i] * 9.5) * dt * 0.5; turn[i] += vel[i] * dt * 0.5; }
      }
      gl.uniform4f(slab.bar, (left + wide / 2 - W / 2) * unit, wide * unit, (H / 2 - foot) * unit, (foot - top) * unit);
      gl.uniform1f(slab.a, turn[i]); gl.uniform1f(slab.flat, smooth(clamp((k - 0.3) / 0.6)));
      for (const r of [0, 1]) { if (r && tall > 0.5) continue; gl.uniform1f(slab.ref, r); gl.drawArrays(gl.TRIANGLES, 0, 36); }
    }
  };
  let raf = 0, last = performance.now(), live = true;
  const frame = (t: number) => { raf = requestAnimationFrame(frame); draw(Math.min(0.05, (t - last) / 1000)); last = t; };
  const once = () => draw(0.016);
  host.classList.add("on");
  if (still) { once(); addEventListener("scroll", once, { passive: true }); } else raf = requestAnimationFrame(frame);
  return {
    /** Stop drawing while opaque sections cover the canvas. */
    play(on: boolean) { if (still || on === live) return; live = on; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() {
      cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerdown", press); removeEventListener("resize", layout);
      document.removeEventListener("input", type); removeEventListener("scroll", once);
    },
  };
}
