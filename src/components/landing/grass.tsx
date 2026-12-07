"use client";
import { useEffect, useRef, useState } from "react";

const CLIP = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_012027_448324b2-f1f7-48a8-8981-0699adc017d7.mp4";
const STILL = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011841_525d6bab-30c3-4351-8bc6-64494d1c6e19.png&w=1600&q=88";
const W = 1200, H = 514; // 21:9 frame store size
const STEP = 0.12;       // seconds between stored frames

const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FS = `precision mediump float; varying vec2 uv; uniform sampler2D a; uniform sampler2D b; uniform float t;
void main(){
  vec3 c = mix(texture2D(a, uv).rgb, texture2D(b, uv).rgb, t);
  float m = max(c.r, c.g);
  float d = c.b - m;
  float alpha = 1. - smoothstep(.05, .26, d);
  c.b = min(c.b, m + .02);
  gl_FragColor = vec4(c * alpha, alpha);
}`;

/**
 * Grass hills keyed out of a flat-blue wind clip. The frame shown follows the cursor's horizontal
 * position, so moving across the page sweeps the gust over the hills; a slow sway keeps it alive.
 */
export function Grass({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { setFallback(true); return; }
    canvas.width = W; canvas.height = H;

    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFallback(true); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(prog, "a"), 0); gl.uniform1i(gl.getUniformLocation(prog, "b"), 1);
    const uT = gl.getUniformLocation(prog, "t");
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, W, H);

    const makeTex = (src: TexImageSource) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      return tex;
    };
    const scratch = document.createElement("canvas"); scratch.width = W; scratch.height = H;
    const sctx = scratch.getContext("2d")!;

    let still: WebGLTexture | null = null;
    const frames: WebGLTexture[] = [];
    let ready = false, alive = true, raf = 0;
    let mx = 0.35, s = 0.35;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const img = new Image(); img.crossOrigin = "anonymous"; img.src = STILL;
    img.onload = () => { if (!alive) return; sctx.drawImage(img, 0, 0, W, H); try { still = makeTex(scratch); } catch { setFallback(true); } };

    // Play the clip once, hidden, storing a frame every STEP seconds.
    let video: HTMLVideoElement | null = null;
    if (!reduce) {
      video = document.createElement("video");
      video.crossOrigin = "anonymous"; video.muted = true; video.playsInline = true; video.preload = "auto"; video.src = CLIP;
      let next = 0;
      const grab = () => {
        if (!alive || !video) return;
        if (video.currentTime >= next && video.readyState >= 2) {
          sctx.clearRect(0, 0, W, H); sctx.drawImage(video, 0, 0, W, H);
          try { frames.push(makeTex(scratch)); } catch { video.pause(); return; }
          next += STEP;
        }
        if (video.ended) { ready = frames.length > 4; return; }
        requestAnimationFrame(grab);
      };
      video.addEventListener("playing", () => requestAnimationFrame(grab), { once: true });
      video.addEventListener("ended", () => { ready = frames.length > 4; });
      video.play().catch(() => {});
    }

    const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth; };
    window.addEventListener("pointermove", onMove, { passive: true });

    const bind = (unit: number, tex: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (ready && frames.length) {
        const sway = 0.06 * Math.sin(time / 2300) + 0.03 * Math.sin(time / 900);
        const target = Math.min(1, Math.max(0, mx + sway));
        s += (target - s) * 0.06;
        const f = s * (frames.length - 1), i = Math.floor(f), j = Math.min(frames.length - 1, i + 1);
        bind(0, frames[i]); bind(1, frames[j]); gl.uniform1f(uT, f - i);
      } else if (still) {
        bind(0, still); bind(1, still); gl.uniform1f(uT, 0);
      } else return;
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      alive = false; cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove);
      if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
      frames.forEach((t) => gl.deleteTexture(t)); if (still) gl.deleteTexture(still);
    };
  }, []);

  if (fallback) return <div className={className} style={{ ...style, background: "linear-gradient(180deg, transparent 0%, #3f8f3a 45%, #2f7a2c 100%)" }} />;
  return <canvas ref={ref} className={className} style={style} aria-hidden />;
}
