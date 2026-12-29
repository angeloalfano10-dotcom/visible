"use client";
import { useEffect, useRef } from "react";

/** The seven bars as fluted glass, with a slow copper light behind them that follows the pointer. */
const FRAG = `precision highp float; uniform vec2 r,m; uniform float t;
float g(vec2 q,vec2 c,float s){vec2 d=q-c;return exp(-dot(d,d)/(s*s));}
void main(){
  vec2 v=gl_FragCoord.xy/r; float a=r.x/r.y, x=v.x*26., lo=0., w=1.;
  for(int i=0;i<7;i++){ float b=i==0?1.:i==1?1.7:i==2?2.5:i==3?3.4:i==4?4.5:i==5?5.8:7.1; if(x>=lo&&x<lo+b){w=b;break;} lo+=b; }
  float u=clamp((x-lo)/w*2.-1.,-1.,1.), cx=(lo+w*.5)/26.;
  vec2 q=vec2((cx+u*(.1+.12*u*u))*a,v.y);
  vec2 c=vec2((.72+.05*sin(t*.23)+(m.x-.5)*.22)*a,.36+.07*sin(t*.31)+(m.y-.5)*.2);
  float l=g(q,c,.62)+.5*g(q,vec2(a*(.42+.06*cos(t*.19)),-.08),.5)+.28*g(q,vec2(a*.98,.95),.5);
  vec3 col=mix(vec3(.039,.051,.063),vec3(.30,.115,.055),smoothstep(.03,.42,l));
  col=mix(col,vec3(.76,.36,.18),smoothstep(.34,.86,l)); col=mix(col,vec3(.97,.80,.66),smoothstep(.86,1.22,l));
  col*=mix(.34,1.,smoothstep(-1.,.35,u))*mix(1.,.72,smoothstep(.7,1.,u));
  float px=26./r.x/w*2.; col+=vec3(.95,.72,.56)*.34*smoothstep(px*2.5,0.,abs(u-1.+px*2.))*(.15+l);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/90.;
  gl_FragColor=vec4(col,1.);
}`;

export function Glass() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Compile the shader only when the section is close.
    let stop: (() => void) | undefined;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); stop = light(ref.current!); } }, { rootMargin: "350px" });
    near.observe(ref.current!);
    return () => { near.disconnect(); stop?.(); };
  }, []);
  return <canvas className="glass" ref={ref} aria-hidden="true" />;
}

function light(cv: HTMLCanvasElement) {
  const gl = cv.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;
  const pr = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const r = gl.getUniformLocation(pr, "r"), m = gl.getUniformLocation(pr, "m"), t = gl.getUniformLocation(pr, "t");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, x = 0.5, y = 0.5, tx = 0.5, ty = 0.5;
  const draw = (now: number) => { x += (tx - x) * 0.05; y += (ty - y) * 0.05; gl.uniform2f(r, cv.width, cv.height); gl.uniform2f(m, x, y); gl.uniform1f(t, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const loop = (now: number) => { raf = requestAnimationFrame(loop); draw(now); };
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); if (still) draw(4000); };
  const ro = new ResizeObserver(size); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting && !still) raf = requestAnimationFrame(loop); }); io.observe(cv);
  const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; };
  cv.parentElement!.addEventListener("pointermove", move);
  const host = cv.parentElement!;
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener("pointermove", move); };
}
