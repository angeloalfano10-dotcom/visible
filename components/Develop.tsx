"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
/**
 * The photograph starts as a barcode of its own colours: one row of its pixels, stretched
 * into bars. Scrolling releases each bar back into the picture, left to right.
 * The pointer pulls nearby columns back into bars until the picture has settled.
 */
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,i;uniform float p,m,k,T;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
  float n=floor(r.x/11.);float c=floor(v.x*n);float a=h(c),b=h(c+71.);
  float x=(c+.5)/n;
  float e=clamp((p*1.75-x*.62-a*.16)/.55,0.,1.);e=e*e*(3.-2.*e);
  float lens=exp(-pow((x-m)*r.x/170.,2.))*k;e=clamp(e-lens*(.45+a*.55)*step(.02,e),0.,1.);
  vec2 s=r.x/r.y>i.x/i.y?vec2(1.,(r.x/r.y>0.?(i.x/i.y)/(r.x/r.y):1.)):vec2((r.x/r.y)/(i.x/i.y),1.);
  vec2 u=(v-.5)*s+.5;float cx=((c+.5)/n-.5)*s.x+.5;
  float line=.62+.05*sin(T*.35+c*.21);
  vec2 q=vec2(mix(cx,u.x,e),mix(line+(b-.5)*.24,u.y,e));
  vec3 col=texture2D(t,q).rgb;
  float half_=mix(.05+a*a*.27+.018*sin(T*1.3+c*.6),.52,smoothstep(0.,.62,e));
  float bar=step(abs(v.y-.5),half_);
  float gap=mix(step(fract(v.x*n),.28+b*.55),1.,smoothstep(.45,.9,e));
  vec3 bg=vec3(.039,.051,.063);
  float edge=smoothstep(.0,.25,e)*(1.-smoothstep(.25,.75,e))*(1.-lens);
  col=mix(col,vec3(.72,.365,.196)*1.2,edge*.55*step(.72,a));
  gl_FragColor=vec4(mix(bg,col,bar*gap),1.);
}`;

export function Develop({ src, alt, children }: { src: StaticImageData; alt: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, cv = el.querySelector("canvas")!, img = el.querySelector("img")!, txt = el.querySelector<HTMLElement>(".dtxt")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { antialias: false });
    if (!gl) return;
    el.classList.add("live");
    const sh = (type: number, s: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); };
    const pr = gl.createProgram()!;
    sh(gl.VERTEX_SHADER, VERT); sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); el.classList.remove("live"); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(["r", "i", "p", "m", "k", "T"].map((n) => [n, gl.getUniformLocation(pr, n)]));
    let raf = 0, ready = false, prog = 0, mx = 0.5, mt = 0.5, k = 0, kt = 0;
    const load = () => {
      if (ready || !img.naturalWidth) return;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.uniform2f(U.i, img.naturalWidth, img.naturalHeight);
      ready = true;
    };
    const size = () => { const d = Math.min(devicePixelRatio, 1.5); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      load(); if (!ready) return;
      const r = el.getBoundingClientRect(), want = Math.max(0, Math.min(1, (innerHeight * 0.55 - r.top) / (r.height - innerHeight * 0.75)));
      prog += (want - prog) * 0.12; mx += (mt - mx) * 0.14; k += (kt - k) * 0.07;
      const show = Math.max(0, Math.min(1, (prog - 0.72) / 0.2));
      txt.style.opacity = String(show); txt.style.translate = `0 ${(1 - show) * 40}px`;
      gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.p, prog * 1.05); gl.uniform1f(U.m, mx); gl.uniform1f(U.k, k * (1 - show)); gl.uniform1f(U.T, t / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = cv.getBoundingClientRect(); mt = (e.clientX - r.left) / r.width; kt = 1; clearTimeout(rest); rest = window.setTimeout(() => (kt = 0), 700); };
    let rest = 0;
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(frame); }, { rootMargin: "20% 0px" });
    io.observe(el); el.addEventListener("pointermove", move);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); clearTimeout(rest); el.removeEventListener("pointermove", move); };
  }, []);
  return (
    <div className="dev dark" ref={root} data-tone="dark">
      <div className="pin">
        <Image src={src} alt={alt} fill sizes="(max-aspect-ratio: 1/1) 160vh, 100vw" style={{ objectFit: "cover" }} />
        <canvas aria-hidden="true" />
        <div className="dtxt">{children}</div>
      </div>
    </div>
  );
}
