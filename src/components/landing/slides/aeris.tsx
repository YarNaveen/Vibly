"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

const IMG = (file: string, w: number, q: number) =>
  "https://images.higgs.ai/?default=1&output=webp&url=" + encodeURIComponent("https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/" + file) + "&w=" + w + "&q=" + q;
const Q: Record<number, number> = { 512: 72, 1024: 80, 2048: 78, 4096: 74 };

/* [title, line, metres above sea level, file] in dive order; picture k holds k+1 at half size in its centre. */
const PICS: [string, string, number, string][] = [
  ["Open Water", "The city on the horizon", 3, "hf_20261127_103446_39e5a1bc-2fa3-48d5-aca2-a97e1a815f3c.c4e94cc146d2bd7587499732b90e3a48c6e6bf4eda81f4b94c1fbc11d1091133.png"],
  ["The Bay", "Skyline at golden hour", 14, "hf_20261127_103440_b28d0ac0-0910-4f65-b668-d4bead225635.ae3366e27f4bd0f5691e803b2db940b2de607c9ef66debcc00a132d3439c68eb.png"],
  ["The Waterfront", "Riverside promenade", 46, "hf_20261127_103431_99a9afa1-01cb-4840-aad7-826a42cbdca4.8d2575e36404ef67ab4c740df8fab43a4ab592e17fa60c5f0c61754a92151584.png"],
  ["AERIS Tower", "52 floors of sky homes", 150, "hf_20261127_103423_26f27d31-ec6d-43d8-9693-74718fc3dc21.c0e8028a5e1a7932c7d5716afd6e325b214bf37e613ee9d7f902fdcbb1804e27.png"],
  ["The Crown", "Rooftop terrace, level 52", 234, "hf_20261127_103415_609887b7-dde0-4583-a14b-ba58b7be63c7.449711641320bf42bdb79b0f42f47568b22911a3dcf154028de8af86e34eb3ae.png"],
  ["Infinity Pool", "Heated, 25 m, level 52", 212, "hf_20261127_103409_1673393f-ca7b-43a8-9cc5-d94b67b36524.f72ce73207e157336b216f5620f437129ee5502d0bc4f8f82c28ac20f49ba471.png"],
  ["Pool Pavilion", "Sliding glass front", 212, "hf_20261127_102504_9eb4d1f7-b5ce-4c86-b953-9b9d9f4c1b26.0bdd8a1a3b8a34791211c38c9187ba9813ba6709dd31009cb92053db315871e8.png"],
  ["Sky Lounge", "Double-aspect living", 212, "hf_20261127_103401_c60a4fd1-b56c-4e70-b4ec-8f8d10eb5e78.6ba8af55c6b59d1142294bddb1b26efc7ab3b08b08db4339f8a65038553bf88e.png"],
  ["Travertine Portal", "Lounge to dining", 212, "hf_20261127_103353_3d928954-7c51-4e5b-b69c-53a088732844.9291bd559803c3f14e9454d749180306ef620f1a8ecdb260d2c3c201a1647d3f.png"],
  ["Dining Room", "A table for twelve", 212, "hf_20261127_103346_2f9425fe-8f9f-4fcc-92c8-ff52e32a0fc5.b2d601c7813d50e33abe2983722ed2d3db7855a5495cd29c62c7b30975826580.png"],
  ["Bronze Doors", "Dining to gallery", 212, "hf_20261127_103341_d3c9bbae-afb7-4858-9d45-0d2966f5a494.77e889da7fa02ef020ce490799f7c168d77b41a7539742dfbf83355dbeee3329.png"],
  ["The Gallery", "Art corridor", 212, "hf_20261127_103334_00750ec4-99ed-4b5e-a538-550060a67502.041b258acf4a373dfbe53c5ac44a654dcd80383d29c7939abf345519b40901ad.png"],
  ["Library Door", "Bronze-edged stone", 212, "hf_20261127_103328_5a5f7ff9-f244-4e6d-9875-728ec5388c05.0cb20612a8c336cb197200088b1c3589f7fb6b522fa6355201a35a5516983d1f.png"],
  ["The Library", "Walnut shelving", 212, "hf_20261127_103321_c14b5a5c-82b6-48a0-89d6-7f84708e7e04.aa8d0acc27b9dae373c13c542bed30a5aaaa5b69332244d10208d0fc60c47c49.png"],
  ["Suite Door", "Library to suite", 212, "hf_20261127_103315_e3640c3e-4a2e-4e6f-8254-16efdc1ff463.8716d8af271b7f31ae7de1345b2a7df5c90defc08410746e44b3bab85ce1bab1.png"],
  ["Primary Suite", "West-facing bedroom", 212, "hf_20261127_103307_a41621af-980c-4180-9232-e2fd9e3119e0.ed3c1bda28948abd99586c0602520bb8ad8cb91ae00aa2bba1f0ee631ba086dd.png"],
  ["The Balcony", "Open to the valley", 212, "hf_20261127_103302_3256e3b1-c800-4a6c-95ad-eacaedc5b44b.6156a6d7066f14ce859f11559ab80dda1ee8d3b7ddbda19f96d7a60076e9e765.png"],
  ["The Valley", "Hills beyond the river", 204, "hf_20261127_103255_4a21f703-5572-4505-aaba-5ab6333c00d9.27ef53e9b4199e349b17d9325b049ee646599e1fd6fa536185a6e09107a7c32a.png"],
  ["The Hills", "Vineyards and cypress", 168, "hf_20261127_103249_5386266d-8f7e-4c97-94fc-b062cefcfa59.8faffc69f496e4debdd710671edc619532e9d0ffcf0af30af5cb6d4527b1ad4f.png"],
  ["Hilltop Estate", "Cypress-lined drive", 96, "hf_20261127_103243_ad090375-a654-4851-83b4-b26b90eb27a9.c20bc1fa80f64f1ad336ecccdf5310128a82e4bb437c0e94f17d511bcc4e274f.png"],
  ["Villa Aeris", "Stone, oak and olive", 44, "hf_20261127_103236_99475e3a-d4ab-47ca-9945-f4b21aafe62e.065f0039bffc1ab74730bf462418842af5a34e2fbae61f527a125293107a4569.png"],
  ["Front Door", "Oak, three metres tall", 42, "hf_20261127_103223_6002d5b4-d51c-450c-87c1-44d5090bc5d4.9bc66429a612d621eb0c41221100b8027d8db0231bfbf6056d632f6ca8e9207c.png"],
  ["Entrance Hall", "Limestone and iron", 42, "hf_20261127_103216_3b404b5b-581b-417d-a05a-26545aa2f8bb.563cae22dc1bdb146848414e5136f84b815a9878b2091c7c6bc916b8740cb5e0.png"],
  ["Courtyard Door", "Hall to courtyard", 42, "hf_20261127_103209_4170fd84-8e5c-47c9-b789-1f2d154d103a.f2e0f08b4230f4dbc7b8fc250295c9d88495baaddfd53a725369554cf5bc02b4.png"],
  ["The Courtyard", "Reflecting pool", 42, "hf_20261127_103203_50a076f1-d8f7-40e4-ab36-0eb82f5fdbc9.116cbbde90a17ede5704100456896343237b0cda7696310feb04d9e04f9975c5.png"],
  ["The Loggia", "Jasmine and lantern light", 42, "hf_20261127_103155_bc51a92b-9f5f-4af0-9fc6-84abfc30e1ca.24a7e1cea248c88bd56419b7619ce1db324349720799128b47a9a1898e0b1fa9.png"],
  ["Garden Salon", "Vaulted plaster ceiling", 42, "hf_20261127_103149_9c415bc5-709e-42e1-9ad3-5266a1a14cc6.cec9755c9e7b73f9212092dbbc0716c591380b7ea6d1a1d7aed4cff9d0ad6225.png"],
  ["Garden Doors", "Steel and glass", 42, "hf_20261127_103140_fce451c0-31d1-43c6-899f-b186b84224e3.b6b486a4dd3f5e09b0985d77506799e516b8871ada3a991c752678b0677158b7.png"],
  ["Terraced Garden", "Steps down to the water", 30, "hf_20261127_103134_58cdac9d-4ee1-404d-9d77-da1eec44a0b5.cfa4454e6b5afeddc7d0ca0f7b2fd783ac703d8846c7531c5803181ab0788e46.png"],
  ["The Jetty", "Lantern-lit timber", 4, "hf_20261127_103127_bb602cee-b9e9-4d89-9923-d93125f25a0b.75fd6e7123b61ba4f43dd4548837cf87a5461c4262b8e910d0c0fc5a32b55060.png"],
  ["Water Pavilion", "Glass on the water", 3, "hf_20261127_103116_5b7a60c4-e3a1-4f13-82fc-37c5a6da17fd.afd28714cdcf654ce94fcc08e1f121975f0492bdcc64ee5e22f49a1d8c8ed594.png"],
  ["Pavilion Lounge", "Timber and linen", 3, "hf_20261127_103107_57e9046f-b610-4bb7-9c04-b3913e47664c.b7fd69581b6795aa6e08d328111a4aa018e06a529704855abd447603fa5b6a41.png"],
  ["Sea Window", "Open to the horizon", 3, "hf_20261127_103100_88dafdaa-1c9d-4ecd-a103-c126598e53c1.64513799efced4d90c8377d5a497ba892f84b488a6851ee64127e6a07b6501ae.png"],
];
const N = PICS.length;
/* Water ripple: [top, half-width, widen] by picture index. */
const RIPPLE: Record<number, [number, number, number]> = { 0: [0.59, 1, 0], 1: [0.675, 1, 0], 2: [0.835, 1, 0], 5: [0.735, 0.24, 1.05] };
const CHAPTERS: [string, string, string][] = [
  ["01 · The Tower", "Fall Into", "the Sky"],
  ["02 · The Hills", "Follow", "the Light"],
  ["03 · The Villa", "Every Door", "Stands Open"],
  ["04 · The Shore", "Arrive at", "the Water"],
];
const chapterOf = (i: number) => (i < 17 ? 0 : i < 21 ? 1 : i < 28 ? 2 : 3);
const wrap = (i: number) => ((i % N) + N) % N;
const dist = (i: number, k: number) => Math.round(((i - k + N + N / 2) % N) - N / 2); // signed wrapped distance
const EASE = "cubic-bezier(.77,0,.18,1)";
const RISE = "cubic-bezier(.16,1,.3,1)";

const VS = `#version 300 es
in vec2 a; uniform vec2 uRes; out vec2 vP;
void main(){ vP = vec2(a.x, -a.y) * .5 * uRes; gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 vP; out vec4 o;
uniform float uS, uF, uT, uRipOn;
uniform sampler2D l0, h0, l1, h1, l2, h2, l3, h3;
uniform float m0, m1, m2, m3;
uniform vec4 r0, r1, r2, r3;
vec3 sharp(sampler2D t, vec2 uv){
  vec2 ts = vec2(textureSize(t, 0));
  vec2 d = fwidth(uv) * ts;
  float ppt = 1. / max(max(d.x, d.y), 1e-5);          // screen pixels per texel
  float s = clamp((ppt - .7) / .7, 0., 1.);
  vec2 px = 1. / ts;
  vec3 c = texture(t, uv, -.5).rgb;
  vec3 a = texture(t, uv + vec2(px.x, 0.), -.5).rgb, b = texture(t, uv - vec2(px.x, 0.), -.5).rgb;
  vec3 e = texture(t, uv + vec2(0., px.y), -.5).rgb, f = texture(t, uv - vec2(0., px.y), -.5).rgb;
  vec3 mn = min(min(a, b), min(e, f)), mx = max(max(a, b), max(e, f));
  vec3 r = c + (c - (a + b + e + f) * .25) * s;
  return clamp(r, min(mn, c), max(mx, c));
}
vec2 ripple(vec2 uv, vec4 r, out float g){
  g = 0.;
  if (r.w < .5 || uRipOn < .5 || uv.y < r.x) return uv;
  float ring = smoothstep(0., .12, min(min(uv.x, 1. - uv.x), min(uv.y, 1. - uv.y)));
  float w = r.y + r.z * (uv.y - r.x);
  float m = (1. - smoothstep(w * .85, w, abs(uv.x - .5))) * smoothstep(r.x, r.x + .02, uv.y) * ring;
  float k = uv.y - r.x;
  uv.x += m * .0011 * (.35 + k * 2.) * sin(uv.y * 380. / (.2 + k) + uT * 1.6 + sin(uv.x * 26. + uT * .7) * 1.4);
  g = m * .05 * pow(max(0., sin(uv.y * 900. + uT * 2.2 + sin(uv.x * 70. + uT) * 3.)), 36.);
  return uv;
}
vec3 layer(sampler2D lo, sampler2D hi, float mx, vec2 uv, vec4 r){
  float g; uv = ripple(uv, r, g);
  vec3 c = sharp(lo, uv);
  if (mx > 0.) c = mix(c, sharp(hi, uv), mx);
  return c + g;
}
float edge(vec2 uv, float e){
  if (e < 1e-4) return step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  return smoothstep(0., e, uv.x) * smoothstep(0., e, 1. - uv.x) * smoothstep(0., e, uv.y) * smoothstep(0., e, 1. - uv.y);
}
void main(){
  vec2 p = vP / uS;
  vec2 u0 = p + .5, u1 = p * 2. + .5, u2 = p * 4. + .5, u3 = p * 8. + .5;
  vec3 c = layer(l0, h0, m0, u0, r0);
  vec3 c1 = layer(l1, h1, m1, u1, r1);
  vec3 c2 = layer(l2, h2, m2, u2, r2);
  vec3 c3 = layer(l3, h3, m3, u3, r3);
  c = mix(c, c1, edge(u1, .03 * (1. - smoothstep(.72, 1., uF))));
  c = mix(c, c2, edge(u2, .03));
  c = mix(c, c3, edge(u3, .03));
  o = vec4(c, 1.);
}`;

type Tex = { t: WebGLTexture; w: number; h: number; size: number };
type Pic = { base?: Tex; mid?: Tex; hi?: Tex; cur?: Tex; prev?: Tex; at: number; midLoading?: boolean; hiLoading?: boolean };

export function AerisSlide({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const heightEl = useRef<HTMLSpanElement>(null);
  const dotEl = useRef<HTMLSpanElement>(null);
  const activeRef = useRef(active);
  const push = useRef<(dv: number) => void>(() => {});
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [cur, setCur] = useState(4);
  const [hint, setHint] = useState(true);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"in" | "out" | "pre">("in");
  const [fallback, setFallback] = useState(false);

  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    const el = root.current, host = canvas.current;
    if (!el || !host) return;
    // A fresh canvas per effect run, so a lost context from a previous run is never reused.
    const cv = document.createElement("canvas");
    cv.className = "absolute inset-0 size-full";
    host.appendChild(cv);
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) { queueMicrotask(() => setFallback(true)); }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
    const ctl = new AbortController();
    let alive = true, raf = 0;

    // ---------- simulation ----------
    let T = 4.1, v = 0.085, dir = 1, paused = false, dragging = false, lastY = 0, firstInput = true;
    const DRIFT = reduce ? 0 : 0.085;
    const touched = () => { if (firstInput) { firstInput = false; setHint(false); } };
    const addSpeed = (dv: number) => { touched(); v = Math.max(-3.2, Math.min(3.2, v + dv)); if (dv) dir = Math.sign(dv); paused = false; };
    push.current = addSpeed;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      addSpeed(Math.max(-240, Math.min(240, e.deltaY * k)) * 0.0022);
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button,a")) return;
      dragging = true; lastY = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; touched();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dy = lastY - e.clientY; lastY = e.clientY;
      T += dy * 0.008; if (dy) { dir = Math.sign(dy); v = 0.085 * dir; }
    };
    const onUp = () => { dragging = false; el.style.cursor = "grab"; };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") addSpeed(0.9);
      else if (e.key === "ArrowUp" || e.key === "PageUp") addSpeed(-0.9);
      else if (e.key === " ") { touched(); paused = !paused; }
      else return;
      e.preventDefault(); e.stopPropagation();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("keydown", onKey);
    const cleanupInput = () => {
      el.removeEventListener("wheel", onWheel); el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp); el.removeEventListener("pointercancel", onUp); el.removeEventListener("keydown", onKey);
    };
    if (!gl) return () => { alive = false; ctl.abort(); cleanupInput(); cv.remove(); };

    // ---------- GL setup ----------
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { queueMicrotask(() => setFallback(true)); return () => { alive = false; ctl.abort(); cleanupInput(); }; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aLoc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("uRes"), uS = U("uS"), uF = U("uF"), uT = U("uT"), uRipOn = U("uRipOn");
    const uL = [0, 1, 2, 3].map((j) => [U("l" + j), U("h" + j), U("m" + j), U("r" + j)] as const);
    uL.forEach(([l, h], j) => { gl.uniform1i(l, 2 * j); gl.uniform1i(h, 2 * j + 1); });
    gl.uniform1f(uRipOn, reduce ? 0 : 1);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");

    const params = (t: WebGLTexture) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    };
    const pool = new Map<string, Tex[]>();
    const alloc = (w: number, h: number, size: number): Tex => {
      const key = `${w}x${h}`;
      const reuse = pool.get(key)?.pop();
      if (reuse) return reuse;
      const t = gl.createTexture()!; params(t);
      gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
      return { t, w, h, size };
    };
    const release = (x: Tex) => { const key = `${x.w}x${x.h}`; if (!pool.has(key)) pool.set(key, []); pool.get(key)!.push(x); };
    const uploadWhole = (x: Tex, bmp: ImageBitmap) => {
      gl.bindTexture(gl.TEXTURE_2D, x.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x.w, x.h, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
      gl.generateMipmap(gl.TEXTURE_2D);
    };
    const load = async (i: number, size: number) => {
      const r = await fetch(IMG(PICS[i][3], size, Q[size]), { signal: ctl.signal, mode: "cors" });
      if (!r.ok) throw new Error(String(r.status));
      return createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "default" });
    };

    const pics: Pic[] = PICS.map(() => ({ at: 0 }));
    const promote = (p: Pic, x: Tex, now: number) => { p.prev = p.cur; p.cur = x; p.at = p.prev ? now : 0; };
    const drop = (p: Pic, key: "mid" | "hi") => {
      const x = p[key]; if (!x) return;
      p[key] = undefined;
      const best = p.hi ?? p.mid ?? p.base;
      if (p.cur === x) { p.cur = best; p.prev = undefined; p.at = 0; }
      if (p.prev === x) { p.prev = undefined; p.at = 0; }
      if (key === "hi") release(x); else gl.deleteTexture(x.t);
    };

    // 1) all 33 at 512 before showing
    let loaded = 0, started = false;
    PICS.forEach((_, i) => {
      load(i, 512).then((bmp) => {
        if (!alive) return bmp.close();
        const x = alloc(bmp.width, bmp.height, 512); uploadWhole(x, bmp); bmp.close();
        pics[i].base = x; if (!pics[i].cur) pics[i].cur = x;
        loaded++; setProgress(loaded / N);
        if (loaded === N) { started = true; setReady(true); }
      }).catch(() => { if (alive) { loaded++; setProgress(loaded / N); } });
    });

    // 2) streaming
    let midBusy = false, hiBusy = 0;
    type Up = { p: Pic; bmp: ImageBitmap; x: Tex; y: number; rows: number; mips: boolean };
    const uploads: Up[] = [];
    const sharpSize = () => { const m = Math.max(cv.width, cv.height); return !phone && m > 1100 ? 4096 : m > 560 ? 2048 : 0; };
    const stream = (k: number) => {
      // 1024: 9 ahead / 5 behind, nearest first, drop beyond 13
      pics.forEach((p, i) => { if (p.mid && Math.abs(dist(i, k)) > 13) drop(p, "mid"); });
      if (!midBusy) {
        const want = [];
        for (let d = -5; d <= 9; d++) want.push(wrap(k + d));
        want.sort((a, b) => Math.abs(dist(a, k)) - Math.abs(dist(b, k)));
        const i = want.find((j) => !pics[j].mid && !pics[j].midLoading && pics[j].base);
        if (i !== undefined) {
          midBusy = true; pics[i].midLoading = true;
          load(i, 1024).then((bmp) => {
            pics[i].midLoading = false; midBusy = false;
            if (!alive || Math.abs(dist(i, wrap(Math.floor(T)))) > 13) return bmp.close();
            const x: Tex = { t: gl.createTexture()!, w: bmp.width, h: bmp.height, size: 1024 }; params(x.t);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); gl.generateMipmap(gl.TEXTURE_2D); bmp.close();
            pics[i].mid = x; if (!pics[i].hi) promote(pics[i], x, performance.now());
          }).catch(() => { pics[i].midLoading = false; midBusy = false; });
        }
      }
      // sharp: current, next 3 in travel direction, 1 behind
      const size = sharpSize();
      const keep = size === 2048 ? 6 : 3;
      pics.forEach((p, i) => { if (p.hi && Math.abs(dist(i, k)) > keep) drop(p, "hi"); });
      if (!size || Math.abs(v) > 1.4 || hiBusy >= 3) return;
      const set = [k, k + dir, k + 2 * dir, k + 3 * dir, k - dir].map(wrap);
      for (const i of set) {
        if (hiBusy >= 3) break;
        const p = pics[i];
        if (p.hi || p.hiLoading || !p.base) continue;
        hiBusy++; p.hiLoading = true;
        load(i, size).then((bmp) => {
          hiBusy--;
          if (!alive || Math.abs(dist(i, wrap(Math.floor(T)))) > keep) { p.hiLoading = false; return bmp.close(); }
          uploads.push({ p, bmp, x: alloc(bmp.width, bmp.height, size), y: 0, rows: size >= 4096 ? 128 : 256, mips: false });
        }).catch(() => { hiBusy--; p.hiLoading = false; });
      }
    };
    const pump = (now: number) => {
      const u = uploads[0]; if (!u) return;
      gl.bindTexture(gl.TEXTURE_2D, u.x.t);
      if (u.y >= u.x.h) {
        if (!u.mips) { gl.generateMipmap(gl.TEXTURE_2D); u.mips = true; return; }
        uploads.shift(); u.bmp.close(); u.p.hiLoading = false; u.p.hi = u.x; promote(u.p, u.x, now); return;
      }
      for (let s = 0; s < 2 && u.y < u.x.h; s++) {
        const rows = Math.min(u.rows, u.x.h - u.y);
        try {
          gl.pixelStorei(gl.UNPACK_SKIP_ROWS, u.y);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, u.y, u.x.w, rows, gl.RGBA, gl.UNSIGNED_BYTE, u.bmp);
          u.y += rows;
        } catch {
          gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, u.x.w, u.x.h, gl.RGBA, gl.UNSIGNED_BYTE, u.bmp); u.y = u.x.h;
        }
        gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
      }
    };

    // ---------- size ----------
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      while (dpr > 1 && w * h * dpr * dpr > 9.5e6) dpr -= 0.25;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    // ---------- loop ----------
    let last = performance.now(), shownH = PICS[4][2], lastCur = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!activeRef.current || !started) return;
      if (!dragging && !paused) {
        const drift = DRIFT * dir;
        const rate = Math.abs(v) > Math.abs(drift) ? 1.6 : 0.8;
        v += (drift - v) * (1 - Math.exp(-rate * dt));
        T += v * dt;
      }
      const k = Math.floor(T), f = T - k, kk = wrap(k);
      stream(kk); pump(now);

      const S = Math.max(cv.width, cv.height) * Math.pow(2, f);
      gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uS, S); gl.uniform1f(uF, f); gl.uniform1f(uT, now / 1000);
      for (let j = 0; j < 4; j++) {
        const i = wrap(k + j), p = pics[i];
        const [, , lM, lR] = uL[j];
        const cur = p.cur ?? p.base!, mix = p.prev && p.at ? Math.min(1, (now - p.at) / 450) : 1;
        gl.activeTexture(gl.TEXTURE0 + 2 * j); gl.bindTexture(gl.TEXTURE_2D, (mix < 1 ? p.prev! : cur).t);
        gl.activeTexture(gl.TEXTURE0 + 2 * j + 1); gl.bindTexture(gl.TEXTURE_2D, cur.t);
        gl.uniform1f(lM, mix < 1 ? mix : 0);
        if (mix >= 1 && p.prev) { p.prev = undefined; p.at = 0; }
        const r = RIPPLE[i];
        gl.uniform4f(lR, r?.[0] ?? 0, r?.[1] ?? 0, r?.[2] ?? 0, r ? 1 : 0);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // picture filling most of the screen: k+1 once it covers more than half the view
      const c = f > 0.5 ? wrap(k + 1) : kk;
      if (c !== lastCur) { lastCur = c; setCur(c); }
      const target = PICS[kk][2] + (PICS[wrap(k + 1)][2] - PICS[kk][2]) * f;
      shownH += (target - shownH) * (1 - Math.exp(-6 * dt));
      if (heightEl.current) heightEl.current.textContent = String(Math.round(shownH));
      if (dotEl.current) dotEl.current.style.bottom = `${(Math.max(0, Math.min(240, shownH)) / 240) * 100}%`;
    };
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false; ctl.abort(); cancelAnimationFrame(raf); ro.disconnect(); cleanupInput();
      uploads.forEach((u) => u.bmp.close());
      pics.forEach((p) => [p.base, p.mid, p.hi].forEach((x) => x && gl.deleteTexture(x.t)));
      pool.forEach((list) => list.forEach((x) => gl.deleteTexture(x.t)));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      cv.remove();
    };
  }, []);

  // Headline swaps only when the chapter changes: old lines slide up and out, new ones slide in.
  const chapter = chapterOf(cur);
  const swapping = useRef(false);
  useEffect(() => {
    if (chapter === shown || swapping.current) return;
    swapping.current = true;
    const a = setTimeout(() => setPhase("out"), 0);
    const b = setTimeout(() => {
      setShown(chapter); setPhase("pre");
      requestAnimationFrame(() => requestAnimationFrame(() => { setPhase("in"); swapping.current = false; }));
    }, 820);
    return () => { clearTimeout(a); clearTimeout(b); swapping.current = false; };
  }, [chapter, shown]);

  const next = wrap(cur + 1);
  const [label, l1, l2] = CHAPTERS[shown];
  const line = (d: number): React.CSSProperties => ({
    display: "block",
    transform: phase === "in" ? "translateY(0)" : phase === "out" ? "translateY(-108%)" : "translateY(108%)",
    transition: phase === "pre" ? "none" : `transform .8s ${EASE} ${d}ms`,
  });
  const rise = (d: number): React.CSSProperties => ({ opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(16px)", transition: `opacity 1s ${RISE} ${d}s, transform 1s ${RISE} ${d}s` });

  if (fallback) {
    return <div className="relative size-full bg-[#0d1420] bg-cover bg-center" style={{ backgroundImage: `url(${IMG(PICS[4][3], 2048, 78)})` }} />;
  }

  return (
    <div ref={root} tabIndex={0} className="relative size-full touch-none select-none overflow-hidden bg-[#0d1420] text-white outline-none" style={{ cursor: "grab", fontFamily: "var(--font-poppins)" }} aria-label="AERIS Sky Homes — scroll, drag or use the arrow keys to dive through the residence">
      <div ref={canvas} className="absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,14,26,.42) 0%, rgba(8,14,26,0) 24%), linear-gradient(0deg, rgba(6,10,20,.6) 0%, rgba(6,10,20,0) 44%)" }} />

      {/* Wordmark */}
      <div className="pointer-events-none absolute left-1/2 top-[calc(58px+clamp(12px,2.2vh,24px))] -translate-x-1/2 text-center" style={rise(0.15)}>
        <div className="leading-none tracking-[.2em]" style={{ fontFamily: "var(--l-marcellus)", fontSize: "clamp(30px,3.1vw,46px)", paddingLeft: ".2em" }}>AERIS</div>
        <div className="mt-2 text-[10px] font-semibold tracking-[.42em]" style={{ paddingLeft: ".42em" }}>SKY HOMES</div>
      </div>

      {/* Chapter + headline */}
      <div className="pointer-events-none absolute left-[4.2vw] bottom-[calc(66px+clamp(18px,3.6vh,40px))] max-[760px]:bottom-[230px] max-[760px]:right-[20px]" style={rise(0.3)}>
        <div className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[.28em]" style={{ opacity: phase === "in" ? 1 : 0, transition: "opacity .5s ease" }}>
          <span className="h-px w-7 bg-white" />{label}
        </div>
        <h2 className="mt-3.5 font-bold leading-[.98] tracking-[-.035em] max-[760px]:!text-[12vw]" style={{ fontSize: "clamp(44px,6.1vw,104px)", textShadow: "0 2px 30px rgba(0,0,0,.22)" }}>
          <span className="block overflow-hidden pb-[.06em]"><span style={line(0)}>{l1}</span></span>
          <span className="block overflow-hidden pb-[.06em]"><span style={line(60)}>{l2}</span></span>
        </h2>
      </div>

      {/* Cards */}
      <div className="absolute bottom-[calc(66px+clamp(18px,3.6vh,40px))] right-[4.2vw] flex items-stretch gap-4 text-[#121418] max-[760px]:bottom-[80px] max-[760px]:left-5 max-[760px]:right-5 max-[760px]:gap-2.5" style={rise(0.45)}>
        <button onClick={() => push.current(1.5)} className="relative flex min-w-[270px] items-center gap-3.5 rounded-[20px] bg-white p-3 pr-12 text-left shadow-[0_20px_50px_-18px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-1 max-[760px]:min-w-0 max-[760px]:flex-1 max-[760px]:pr-3" aria-label={`Dive to ${PICS[next][0]}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={next} src={IMG(PICS[next][3], 512, 72)} alt="" className="h-[74px] w-[96px] shrink-0 rounded-[13px] object-cover max-[760px]:h-[52px] max-[760px]:w-[64px]" style={{ animation: "lp-fade .35s ease both" }} />
          <span key={`t${next}`} className="min-w-0" style={{ animation: "lp-fade .35s ease both" }}>
            <span className="block text-[10px] font-semibold tracking-[.22em] text-[#9aa1ad]">NEXT</span>
            <span className="mt-0.5 block truncate text-[15px] font-semibold">{PICS[next][0]}</span>
            <span className="block truncate text-[11px] text-[#6b7280]">{PICS[next][1]}</span>
          </span>
          <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-black text-white max-[760px]:hidden"><ArrowUpRight className="size-3.5" /></span>
        </button>
        <div className="flex flex-col justify-center rounded-[20px] bg-white px-5 py-3 shadow-[0_20px_50px_-18px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-1">
          <div className="text-[34px] font-semibold leading-none tabular-nums max-[760px]:text-[26px]"><span ref={heightEl}>{PICS[4][2]}</span><span className="ml-0.5 text-[18px]">m</span></div>
          <div className="mt-1 whitespace-nowrap text-[12px] text-[#8b93a1]">above sea level</div>
        </div>
      </div>

      {/* Height ruler */}
      <div className="pointer-events-none absolute right-[2.1vw] top-[18vh] bottom-[30vh] w-10 max-[760px]:hidden" style={rise(0.6)}>
        <div className="absolute bottom-0 right-0 top-0 w-px bg-white/55" />
        {Array.from({ length: 25 }, (_, n) => n * 10).map((m) => (
          <div key={m} className="absolute right-0 flex items-center" style={{ bottom: `${(m / 240) * 100}%`, transform: "translateY(50%)" }}>
            {m % 60 === 0 && <span className="mr-1.5 text-[9px] tabular-nums text-white/70">{m}</span>}
            <span className={`h-px bg-white/60 ${m % 60 === 0 ? "w-3" : "w-1.5"}`} />
          </div>
        ))}
        <span ref={dotEl} className="absolute right-[-5px] size-[11px] translate-y-1/2 rounded-full bg-white" style={{ bottom: "0%", boxShadow: "0 0 0 4px rgba(255,196,120,.25), 0 0 18px 4px rgba(255,180,90,.55)" }} />
      </div>

      {/* Scroll hint */}
      <div className="pointer-events-none absolute bottom-[calc(66px+clamp(18px,3.6vh,40px))] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 max-[980px]:hidden" style={{ opacity: ready && hint ? 1 : 0, transition: "opacity .6s ease" }}>
        <span className="relative h-[30px] w-[19px] rounded-full border border-white/80"><span className="absolute left-1/2 top-1.5 size-1 -translate-x-1/2 rounded-full bg-white" style={{ animation: "lp-mouse 1.6s ease-in-out infinite" }} /></span>
        <span className="text-[11px] font-semibold tracking-[.3em]">SCROLL TO DIVE IN</span>
      </div>

      {/* Loader */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center bg-[#0d1420]" style={{ opacity: ready ? 0 : 1, transition: "opacity 1s ease" }}>
        <div className="text-center">
          <div className="text-[40px] tracking-[.2em]" style={{ fontFamily: "var(--l-marcellus)", paddingLeft: ".2em" }}>AERIS</div>
          <div className="mx-auto mt-4 h-px w-[160px] bg-white/15"><div className="h-full origin-left bg-white transition-transform duration-300" style={{ transform: `scaleX(${progress})` }} /></div>
        </div>
      </div>
    </div>
  );
}
