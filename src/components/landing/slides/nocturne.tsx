"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * Nocturne — a fictional cold brew brand. Three product slides inside the hero slider.
 * Each slide plays a short entrance clip once (ice drops / cream pours, pieces glide out), then holds still.
 * Switching shoots the old product and copy off sideways with a ghosted motion smear while the new one
 * flies in from the same side and settles; the stage colour cross-dissolves underneath.
 * Everything is laid out in a 1440×900 design frame scaled by --u. The page keeps its own scroll:
 * no wheel capture here, only arrows, dashes, horizontal swipes, keys and a 4.5 s autoplay.
 */
import { useEffect, useRef } from "react";

const CF = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const img = (f: string, w: number) => `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CF + f)}&w=${w}&q=85`;

type Slide = {
  plate: string; pre: string; clip: string; vy: string; vs: number; preload: "auto" | "metadata";
  stage: string; ink: string; muted: string; pill: string; fill: string; fillInk: string; line: string; lineInk: string; navInk: string;
  tag: string; head: [string, string]; body: [string, string]; alt: string;
};
const SLIDES: Slide[] = [
  {
    plate: "hf_20261207_100911_51b2fc42-b0ba-407a-9eeb-28b15bf816d4.png", pre: "hf_20261207_170409_496bb6ca-6c0d-4197-951a-e70c7912f5d8.png", clip: "hf_20261207_171126_15e61ce1-6cae-42cf-b9b6-e20890026358.mp4", vy: "0.185%", vs: 0.9975, preload: "auto",
    stage: "#04070e", ink: "#e2e8ef", muted: "#c4ccd7", pill: "#cf9e61", fill: "#d0a473", fillInk: "#15100a", line: "#cf9e61", lineInk: "#ffffff", navInk: "#ffffff",
    tag: "Slow steeped", head: ["Night", "Brew"], body: ["Bold, smooth cold brew coffee, crafted for late hours.", "Less acidity. More flavour."],
    alt: "Nocturne Night Brew can beside an iced coffee glass with floating ice and coffee beans",
  },
  {
    plate: "hf_20261207_100950_60a756f6-7fc8-4ccd-9cbd-0de684c1e8c1.png", pre: "hf_20261207_170412_91af67a7-5b84-4fc2-9424-430922c7bcd8.png", clip: "hf_20261207_171129_335a7aa6-dc67-4871-bf0c-3f650ed4e3ef.mp4", vy: "0.185%", vs: 0.9975, preload: "metadata",
    stage: "#c3cdd7", ink: "#03050e", muted: "#3b4352", pill: "#8a5d28", fill: "#cf9e61", fillInk: "#15100a", line: "#03050e", lineInk: "#03050e", navInk: "#03050e",
    tag: "Sweet cream", head: ["Cold", "Cream"], body: ["Silky vanilla cream swirled into our slow cold brew.", "Soft, sweet and chilled."],
    alt: "Nocturne Cold Cream can beside an iced coffee with a sweet cream swirl, ice and vanilla pods",
  },
  {
    plate: "hf_20261207_100953_8fcb15c8-0bf8-42f4-9af1-5aa97c9dafa4.png", pre: "hf_20261207_170414_3c6580f1-b6de-4bd3-8850-3a37d28d9068.png", clip: "hf_20261207_171132_e50ba198-be5e-4477-9661-dfc3e41d5d9d.mp4", vy: "0.37%", vs: 0.9975, preload: "metadata",
    stage: "#0a0500", ink: "#f3e9de", muted: "#d2c4b4", pill: "#d9a86c", fill: "#d0a473", fillInk: "#15100a", line: "#cf9e61", lineInk: "#ffffff", navInk: "#ffffff",
    tag: "Salted caramel", head: ["Caramel", "Dusk"], body: ["Golden caramel folded into dark, velvety cold brew.", "Rich, smooth and mellow."],
    alt: "Nocturne Caramel Dusk can beside an iced coffee with caramel drizzle, beans and caramel pieces",
  },
];

// Switch constants, measured from the reference reel.
const K = 2302, P = 2.4, OLD_COPY = 1.13, A = 214, T0 = 0.533, TAU = 0.197, CAP = 900, IN_ART = 0.47, F0 = 0.18, F1 = 0.82, END = 1.7, V0 = 750, KS = 0.07;
const AUTOPLAY = 4500;
const TOP = 66, BOTTOM = 62; // room for the hero frame's logo tab and bottom notches

const CSS = `
.noc{position:relative;width:100%;height:100%;overflow:hidden;background:#04070e;font-family:var(--font-inter),Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;touch-action:pan-y;outline:none;--mx:0%;--my:0%;--mb:0%}
.noc.gy{--my:6%;--mb:6%}.noc.sm{--my:9%;--mb:24%}
.noc .sl{position:absolute;inset:0;background:var(--stage);visibility:hidden;z-index:1}
.noc .sl.is-on{visibility:visible}
.noc .art{position:absolute;left:calc(var(--ox)*1px);top:calc(var(--oy)*1px);width:calc(var(--u)*1440px);height:calc(var(--u)*900px)}
.noc .art::after{content:"";position:absolute;inset:0 -100%;z-index:3;pointer-events:none;background:
 linear-gradient(90deg,var(--stage),transparent var(--mx)) left/100% 100% no-repeat,
 linear-gradient(270deg,var(--stage),transparent var(--mx)) right/100% 100% no-repeat,
 linear-gradient(180deg,var(--stage),transparent var(--my)) top/100% 100% no-repeat,
 linear-gradient(0deg,var(--stage),transparent var(--mb)) bottom/100% 100% no-repeat}
.noc .mv{position:absolute;inset:0;will-change:transform}
.noc .mv>img{position:absolute;left:0;top:0;width:100%;aspect-ratio:2048/1280;object-fit:cover;object-position:50% 0;display:block}
.noc .mir{position:absolute;top:0;width:100%;height:100%;background:var(--img) 50% 0/100% auto no-repeat;transform:scaleX(-1)}
.noc .mir.l{right:100%}.noc .mir.r{left:100%}
.noc .vid{position:absolute;left:0;top:0;width:100%;height:90%;transform:translateY(var(--vy)) scale(var(--vs));transform-origin:50% 0;opacity:0;overflow:hidden}
.noc .vid.on{opacity:1}
.noc .vid img,.noc .vid video,.noc .vid canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.noc .vid img{object-fit:cover;object-position:50% 0}
.noc .vid video{object-fit:fill;opacity:0}.noc .vid video.on{opacity:1}
.noc .seam{position:absolute;inset:0;background:var(--img) 0 0/100% auto no-repeat;-webkit-mask:linear-gradient(180deg,transparent 77.4%,#000 90%);mask:linear-gradient(180deg,transparent 77.4%,#000 90%)}
.noc .copy{position:absolute;z-index:4;left:calc((var(--ox) + 320*var(--u))*1px);top:calc((var(--oy) + 491*var(--u))*1px);width:calc(var(--u)*801px);display:flex;flex-direction:column;align-items:center;text-align:center;color:var(--ink);will-change:transform}
.noc .pill{display:inline-flex;align-items:center;height:calc(var(--u)*43px);padding:0 calc(var(--u)*19px) 0 calc(var(--u)*20.5px);border:calc(var(--u)*1.6px) solid var(--pill);border-radius:999px;color:var(--pill);font:760 calc(var(--u)*15.4px)/1 var(--l-archivo),Archivo,sans-serif;font-stretch:115%;letter-spacing:.13em;text-transform:uppercase}
.noc .hd{margin:calc(var(--u)*12px) 0 0;font:900 calc(var(--u)*83px)/calc(var(--u)*71px) var(--l-archivo),Archivo,sans-serif;font-stretch:112%;letter-spacing:-.005em;text-transform:uppercase;white-space:nowrap}
.noc .hd span,.noc .bd span{display:block}
.noc .bd{margin:calc(var(--u)*8px) 0 0;font-size:calc(var(--u)*16px);line-height:calc(var(--u)*24px);color:var(--muted)}
.noc .btns{display:flex;gap:calc(var(--u)*15px);margin-top:calc(var(--u)*17px)}
.noc .btn{display:inline-flex;align-items:center;justify-content:center;width:calc(var(--u)*152px);height:calc(var(--u)*45px);border-radius:999px;font-weight:550;font-size:calc(var(--u)*13.6px);transition:transform .35s cubic-bezier(.2,.7,.2,1);cursor:pointer}
.noc .btn:hover{transform:translateY(-1px)}
.noc .btn.fill{background:var(--fill);color:var(--fillInk)}
.noc .btn.line{border:calc(var(--u)*1.6px) solid var(--line);color:var(--lineInk)}
.noc .nav{position:absolute;inset:0 0 auto 0;height:calc(var(--nu)*78px + ${TOP - 40}px);z-index:5;color:var(--navInk);transition:color .45s;pointer-events:none}
.noc .logo{position:absolute;left:calc(var(--nu)*60px);top:calc(var(--nu)*25px);font:600 calc(var(--nu)*31.6px)/1.1 var(--l-serif),Newsreader,Georgia,serif;letter-spacing:-.01em;pointer-events:auto}
.noc .search{position:absolute;right:calc(var(--nu)*150px);top:calc(var(--nu)*29px);width:calc(var(--nu)*20px);height:calc(var(--nu)*20px)}
.noc .cart{position:absolute;right:calc(var(--nu)*56px);top:calc(var(--nu)*22px);width:calc(var(--nu)*68px);height:calc(var(--nu)*33px);border-radius:999px;background:#cd9f6e;color:#16100a;font:500 calc(var(--nu)*14.4px)/1 var(--font-inter),Inter,sans-serif;display:flex;align-items:center;justify-content:center;overflow:visible;pointer-events:auto}
.noc .badge{position:absolute;right:-6px;top:-6px;height:19px;min-width:19px;padding:0 5px;border-radius:999px;background:#fbf7f1;color:#16100a;font:700 11px/19px var(--font-inter),Inter,sans-serif;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.noc .arr{position:absolute;z-index:6;top:calc((var(--oy) + 367*var(--u))*1px);width:max(32px,calc(var(--u)*46px));height:max(32px,calc(var(--u)*46px));border-radius:50%;background:#fafafa;display:grid;place-items:center;box-shadow:0 2px 10px rgba(0,0,0,.16);transition:transform .35s cubic-bezier(.2,.7,.2,1);cursor:pointer}
.noc .arr:hover{transform:scale(1.06)}.noc .arr svg{width:42%;height:42%}
.noc #prev{left:calc(var(--nu)*20px)}.noc #next{right:calc(var(--nu)*20px)}
.noc .dashes{position:absolute;z-index:6;left:50%;transform:translateX(-50%);top:calc((var(--oy) + 843*var(--u))*1px);display:flex;gap:calc(var(--u)*8px)}
.noc .dash{position:relative;width:calc(var(--u)*46px);height:max(3px,calc(var(--u)*4px));background:var(--navInk);opacity:.32;transition:opacity .45s,background-color .45s;cursor:pointer;border:0;padding:0}
.noc .dash::after{content:"";position:absolute;inset:-10px}
.noc .dash[aria-selected=true]{opacity:1}
.noc .fly{position:fixed;z-index:60;pointer-events:none;border-radius:13%/4.2%;filter:drop-shadow(0 14px 18px rgba(0,0,0,.28));will-change:transform,opacity}
.noc.sm .copy{left:16px;right:16px;width:auto;top:calc((var(--oy) + 505*var(--u))*1px)}
.noc.sm .pill{height:34px;font-size:12.5px;padding:0 15px 0 16px;border-width:1.4px}
.noc.sm .hd{font-size:min(84px,12.6vw);line-height:.86;margin-top:14px}
.noc.sm .bd{font-size:15px;line-height:22px;max-width:30em}.noc.sm .bd span{display:inline}
.noc.sm .btns{gap:12px}
.noc.sm .btn{width:auto;height:44px;padding:0 24px;font-size:14.5px}.noc.sm .btn.line{border-width:1.4px}
.noc.sm .search{display:none}.noc.sm .logo{left:16px;font-size:19px;top:20px}.noc.sm .cart{right:14px;top:16px}
.noc.sm .dashes{top:auto;bottom:${BOTTOM + 10}px;gap:7px}.noc.sm .dash{width:34px;height:3px}
.noc.sm .arr{width:40px;height:40px;top:calc((var(--oy) + 300*var(--u))*1px)}
.noc.sm #prev{left:12px}.noc.sm #next{right:12px}
@media (prefers-reduced-motion:reduce){.noc *{transition:none!important}}
`;

const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function NocturneSlide({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const api = useRef<{ setActive: (on: boolean) => void } | null>(null);

  useEffect(() => { activeRef.current = active; api.current?.setActive(active); }, [active]);

  useEffect(() => {
    const hero = root.current;
    if (!hero) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sl = [...hero.querySelectorAll<HTMLElement>(".sl")];
    const mv = sl.map((s) => s.querySelector<HTMLElement>(".mv")!);
    const copy = sl.map((s) => s.querySelector<HTMLElement>(".copy")!);
    const vbox = sl.map((s) => s.querySelector<HTMLElement>(".vid")!);
    const vids = sl.map((s) => s.querySelector<HTMLVideoElement>("video")!);
    const plates = sl.map((s) => s.querySelector<HTMLImageElement>(".mv>img")!);
    const dashes = [...hero.querySelectorAll<HTMLElement>(".dash")];
    const cart = hero.querySelector<HTMLElement>(".cart")!;
    let cur = 0, u = 1, alive = true, count = 0;

    // ---------- layout ----------
    const fit = () => {
      const W = hero.clientWidth, H = hero.clientHeight;
      const small = W <= 820 || H > W;
      let nu: number, ox: number, oy: number;
      if (!small) {
        const Hh = H - BOTTOM; // keep the product and dashes clear of the hero's bottom notches
        const contain = Math.min(W / 1440, Hh / 900), cover = Math.max(W / 1440, Hh / 900);
        nu = Math.min(W / 1440, Math.max(Hh / 900, 0.8));
        u = Math.min(cover, contain * 1.12, (Hh - TOP - 10) / 790);
        ox = (W - 1440 * u) / 2;
        oy = Math.min((Hh - 900 * u) / 2 + 20, Hh - 870 * u);
      } else {
        const copyH = Math.max(240, ...copy.map((c) => c.offsetHeight));
        const navH = TOP, dashH = 64 + BOTTOM - 20;
        u = Math.min(W / 600, (H - navH - dashH - copyH - 8) / 425);
        ox = W / 2 - 728 * u;
        oy = navH + Math.max(0, (H - navH - dashH - (425 * u + copyH)) / 2) - 80 * u;
        nu = Math.max(0.62, Math.min(W / 760, 1));
      }
      hero.style.setProperty("--u", String(u));
      hero.style.setProperty("--ox", String(ox));
      hero.style.setProperty("--oy", String(oy));
      hero.style.setProperty("--nu", String(nu));
      hero.classList.toggle("gx", ox > 0.5);
      hero.classList.toggle("gy", oy > 0.5);
      hero.classList.toggle("sm", small);
    };
    const ro = new ResizeObserver(fit); ro.observe(hero); fit();
    document.fonts?.ready.then(() => alive && fit());

    // ---------- clips ----------
    const startClip = (i: number) => {
      if (reduce) return;
      const v = vids[i], box = vbox[i];
      box.classList.add("on");
      v.classList.remove("on");
      try { v.currentTime = 0; } catch {}
      v.defaultPlaybackRate = v.playbackRate = 1.5;
      const shown = () => v.classList.add("on");
      const rv = v as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number };
      if (rv.requestVideoFrameCallback) rv.requestVideoFrameCallback(shown); else v.addEventListener("playing", shown, { once: true });
      v.play().catch(() => {});
    };
    const stopClip = (i: number) => { vids[i].pause(); vbox[i].classList.remove("on"); vids[i].classList.remove("on"); };

    // ---------- UI state ----------
    const setUI = (i: number) => {
      hero.style.setProperty("--navInk", SLIDES[i].navInk);
      dashes.forEach((d, k) => d.setAttribute("aria-selected", String(k === i)));
    };

    // ---------- switch engine ----------
    type Ghosts = { plate: HTMLElement[]; text: HTMLElement[] };
    let sw: null | { from: number; to: number; d: number; t0: number; carry: number; lastIx: number; g: Ghosts[]; raf: number; flipped: boolean } = null;

    const makeGhosts = (i: number): Ghosts => {
      const plate: HTMLElement[] = [], text: HTMLElement[] = [];
      const art = mv[i].parentElement!;
      const showVid = vbox[i].classList.contains("on");
      for (let k = 0; k < 3; k++) {
        const c = mv[i].cloneNode(true) as HTMLElement;
        const vb = c.querySelector(".vid");
        if (vb) {
          if (showVid) {
            // A still of the current clip frame (or the start still) stands in for the video in the copy.
            const cv = document.createElement("canvas"); cv.width = 960; cv.height = 540;
            try {
              const v = vids[i];
              const g = cv.getContext("2d")!;
              if (v.readyState >= 2 && v.classList.contains("on")) g.drawImage(v, 0, 0, 960, 540);
              else { const p = vbox[i].querySelector("img")!; g.drawImage(p, 0, 0, p.naturalWidth, p.naturalWidth * 9 / 16, 0, 0, 960, 540); }
            } catch {}
            vb.replaceChildren(cv);
          } else vb.remove();
        }
        c.style.position = "absolute"; c.style.opacity = "0.001"; c.setAttribute("aria-hidden", "true");
        c.querySelectorAll("img").forEach((im) => { im.alt = ""; });
        art.appendChild(c); plate.push(c);
      }
      for (let k = 0; k < 9; k++) {
        const c = copy[i].cloneNode(true) as HTMLElement;
        c.setAttribute("aria-hidden", "true"); c.inert = true; c.style.opacity = "0.001"; c.style.pointerEvents = "none";
        sl[i].appendChild(c); text.push(c);
      }
      return { plate, text };
    };
    const dropGhosts = (g: Ghosts) => { g.plate.forEach((x) => x.remove()); g.text.forEach((x) => x.remove()); };

    // Place a layer and its ghosts across a streak of length L (design px).
    const place = (main: HTMLElement, ghosts: HTMLElement[], x: number, L: number, plate: boolean) => {
      const n = ghosts.length + 1;
      if (L < 1.5) {
        main.style.transform = `translate3d(${x * u}px,0,0)`; main.style.opacity = "1";
        ghosts.forEach((gh) => { gh.style.transform = main.style.transform; gh.style.opacity = "0.001"; });
        return;
      }
      const w = plate ? 1 : 1 - 0.75 * Math.min(1, L / 20);
      [main, ...ghosts].forEach((el, j) => {
        const off = (j / (n - 1) - 0.5) * L;
        el.style.transform = `translate3d(${(x + off) * u}px,0,0)`;
        el.style.opacity = String(plate ? 1 / (j + 1) : w);
      });
    };
    const clear = (i: number) => { mv[i].style.transform = ""; copy[i].style.transform = ""; mv[i].style.opacity = ""; copy[i].style.opacity = ""; };

    const finish = () => {
      if (!sw) return;
      cancelAnimationFrame(sw.raf);
      const { from, to, g } = sw;
      g.forEach(dropGhosts);
      clear(from); clear(to);
      sl[from].classList.remove("is-on"); sl[from].style.opacity = ""; sl[from].style.zIndex = "";
      sl[to].style.opacity = ""; sl[to].style.zIndex = "";
      stopClip(from);
      setUI(to);
      sw = null;
    };

    const go = (to: number, d: number) => {
      if (to === cur && !sw) return;
      let carry = 0;
      if (sw) { carry = sw.lastIx; const keep = sw.to; finish(); cur = keep; }
      if (to === cur) return;
      const from = cur;
      sl.forEach((s, k) => { if (k !== from && k !== to) { s.classList.remove("is-on"); stopClip(k); } });
      cur = to;
      if (reduce) { sl[from].classList.remove("is-on"); sl[to].classList.add("is-on"); setUI(to); return; }
      sl[to].classList.add("is-on"); sl[to].style.zIndex = "2"; sl[to].style.opacity = "0.001";
      sl[from].style.zIndex = "1";
      startClip(to);
      const g = [makeGhosts(from), makeGhosts(to)];
      sw = { from, to, d, t0: performance.now(), carry, lastIx: 0, g, raf: 0, flipped: false };
      const s = sw;
      const frame = (now: number) => {
        if (sw !== s) return;
        const t = (now - s.t0) / 1000;
        if (t >= END) { finish(); return; }
        const f = smooth((t - F0) / (F1 - F0));
        sl[to].style.opacity = String(Math.max(f, 0.001));
        if (f >= 0.5 && !s.flipped) { s.flipped = true; setUI(to); }
        // outgoing: accelerates away
        if (f < 1) {
          const out = -K * Math.pow(t, P), vel = K * P * Math.pow(t, P - 1);
          place(mv[from], s.g[0].plate, d * out + s.carry * IN_ART, Math.min(220, Math.max(0, vel - V0) * KS), true);
          place(copy[from], s.g[0].text, d * out * OLD_COPY + s.carry, Math.min(220, Math.max(0, vel * OLD_COPY - V0) * KS), false);
        } else sl[from].classList.remove("is-on");
        // incoming: flies in from the same side, settles exponentially
        const raw = A * Math.exp(-(t - T0) / TAU);
        const ix = Math.min(CAP, raw), sp = raw >= CAP ? 0 : ix / TAU;
        s.lastIx = d * ix;
        place(copy[to], s.g[1].text, d * ix, Math.min(220, Math.max(0, sp - V0) * KS), false);
        place(mv[to], s.g[1].plate, d * ix * IN_ART, Math.min(220, Math.max(0, sp * IN_ART - V0) * KS), true);
        s.raf = requestAnimationFrame(frame);
      };
      s.raf = requestAnimationFrame(frame);
    };

    // ---------- autoplay ----------
    let timer = 0;
    const arm = () => {
      clearTimeout(timer);
      if (reduce || !activeRef.current || document.hidden) return;
      timer = window.setTimeout(() => { go((cur + 1) % SLIDES.length, 1); arm(); }, AUTOPLAY);
    };
    const step = (dir: number, wrap: boolean) => {
      const n = cur + dir;
      if (!wrap && (n < 0 || n >= SLIDES.length)) return;
      go((n + SLIDES.length) % SLIDES.length, dir);
      arm();
    };

    // ---------- inputs ----------
    const ctl = new AbortController(), o = { signal: ctl.signal };
    hero.querySelector("#prev")!.addEventListener("click", () => step(-1, true), o);
    hero.querySelector("#next")!.addEventListener("click", () => step(1, true), o);
    dashes.forEach((b, k) => b.addEventListener("click", () => { if (k !== cur) { go(k, k < cur ? -1 : 1); arm(); } }, o));
    let tx = 0, ty = 0;
    hero.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { ...o, passive: true });
    hero.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1, false); // vertical swipes keep scrolling the page
    }, o);
    hero.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") step(1, false); else if (e.key === "ArrowLeft") step(-1, false); else return;
      e.preventDefault(); e.stopPropagation();
    }, o);

    // ---------- Shop Now: the can flies into the cart ----------
    const bump = () => {
      count++;
      cart.setAttribute("aria-label", `Cart, ${count} item${count > 1 ? "s" : ""}`);
      let b = cart.querySelector<HTMLElement>(".badge");
      const first = !b;
      if (!b) { b = document.createElement("span"); b.className = "badge"; cart.appendChild(b); }
      b.textContent = String(count);
      if (!reduce) {
        cart.animate([{ transform: "scale(1)" }, { transform: "scale(1.14,.84)", offset: 0.28 }, { transform: "scale(.95,1.08)", offset: 0.58 }, { transform: "scale(1.02,.98)", offset: 0.8 }, { transform: "scale(1)" }], { duration: 560, easing: "ease-out" });
        b.animate([{ transform: `scale(${first ? 0 : 1})` }, { transform: "scale(1.35)", offset: 0.45 }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
      }
    };
    hero.querySelectorAll<HTMLElement>(".shop").forEach((btn, i) => btn.addEventListener("click", (e) => {
      e.preventDefault(); arm();
      if (reduce) { bump(); return; }
      const r = plates[i].getBoundingClientRect(), k = r.width / 2048;
      const w = 224 * k, h = 564 * k;
      const sx = r.left + (806 + 112) * k, sy = r.top + (134 + 282) * k;
      const cr = cart.getBoundingClientRect();
      const ex = cr.left + cr.width / 2, ey = cr.top + cr.height * 0.55;
      const cx = sx + 0.8 * (ex - sx), cy = Math.max(6, ey - 80);
      const end = (0.95 * cr.height) / h, rot = 14 * Math.sign(ex - sx || 1);
      const fly = document.createElement("div");
      fly.className = "fly";
      Object.assign(fly.style, { left: `${sx - w / 2}px`, top: `${sy - h / 2}px`, width: `${w}px`, height: `${h}px`, backgroundImage: `url("${plates[i].currentSrc || plates[i].src}")`, backgroundSize: `${r.width}px auto`, backgroundPosition: `${-806 * k}px ${-134 * k}px` });
      hero.appendChild(fly);
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1050), t = easeIO(p);
        const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex;
        const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
        const lift = p < 0.14 ? 1 + 0.06 * Math.sin((p / 0.14) * Math.PI / 2) : 1.06;
        const sc = lift * (1 + (end - 1) * Math.pow(t, 0.6));
        fly.style.transform = `translate(${x - sx}px,${y - sy}px) rotate(${rot * Math.sin(Math.PI * t)}deg) scale(${sc})`;
        fly.style.opacity = String(p > 0.9 ? 1 - (p - 0.9) / 0.1 : 1);
        if (p < 1) requestAnimationFrame(tick); else { fly.remove(); bump(); }
      };
      requestAnimationFrame(tick);
    }, o));

    // ---------- start / pause with the hero slider ----------
    const onVis = () => {
      if (document.hidden) { clearTimeout(timer); vids[cur].pause(); }
      else if (activeRef.current) { if (vbox[cur].classList.contains("on") && !vids[cur].ended) vids[cur].play().catch(() => {}); arm(); }
    };
    document.addEventListener("visibilitychange", onVis, o);
    let started = false;
    const begin = () => {
      if (started || !alive) return;
      started = true;
      startClip(cur);
      // Warm the other decoders one at a time so the first switch to them doesn't stall.
      vids[cur].addEventListener("playing", async () => {
        for (let k = 0; k < vids.length; k++) {
          if (k === cur || !alive) continue;
          const v = vids[k];
          try { v.muted = true; await v.play(); await new Promise((r) => setTimeout(r, 120)); v.pause(); v.currentTime = 0; } catch {}
        }
      }, { once: true, signal: ctl.signal });
      arm();
    };
    api.current = {
      setActive: (on) => {
        if (on) { if (started) { startClip(cur); arm(); } else Promise.all(plates.map((p) => p.decode().catch(() => {}))).then(begin); }
        else { clearTimeout(timer); if (sw) finish(); vids.forEach((v) => v.pause()); }
      },
    };
    setUI(0);
    if (activeRef.current) api.current.setActive(true);

    return () => { alive = false; ctl.abort(); ro.disconnect(); clearTimeout(timer); if (sw) cancelAnimationFrame(sw.raf); api.current = null; };
  }, []);

  return (
    <div ref={root} className="noc" tabIndex={0} aria-roledescription="carousel" aria-label="Nocturne cold brew">
      <style>{CSS}</style>
      {SLIDES.map((s, i) => {
        const H = i === 0 ? "h1" : "h2";
        const vars = { "--stage": s.stage, "--ink": s.ink, "--muted": s.muted, "--pill": s.pill, "--fill": s.fill, "--fillInk": s.fillInk, "--line": s.line, "--lineInk": s.lineInk, "--img": `url("${img(s.plate, 2048)}")`, "--vy": s.vy, "--vs": s.vs } as React.CSSProperties;
        return (
          <section key={s.tag} className={`sl${i === 0 ? " is-on" : ""}`} style={vars} aria-roledescription="slide" aria-label={`${i + 1} of 3: ${s.head.join(" ")}`}>
            <div className="art">
              <div className="mv">
                <img src={img(s.plate, 2048)} alt={s.alt} crossOrigin="anonymous" decoding="async" />
                <i className="mir l" /><i className="mir r" />
                <div className="vid">
                  <img src={img(s.pre, 1920)} alt="" crossOrigin="anonymous" />
                  <video src={CF + s.clip} muted playsInline disablePictureInPicture crossOrigin="anonymous" preload={s.preload} />
                </div>
                <i className="seam" />
              </div>
            </div>
            <div className="copy">
              <span className="pill">{s.tag}</span>
              <H className="hd"><span>{s.head[0]}</span><span>{s.head[1]}</span></H>
              <p className="bd"><span>{s.body[0]}</span> <span>{s.body[1]}</span></p>
              <div className="btns"><a href="#" className="btn fill shop">Shop Now</a><a href="#" className="btn line" onClick={(e) => e.preventDefault()}>Learn More</a></div>
            </div>
          </section>
        );
      })}
      <header className="nav">
        <span className="logo">Nocturne</span>
        <svg className="search" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><circle cx="10.5" cy="10.5" r="7" /><path d="M16 16l5.5 5.5" /></svg>
        <a href="#" className="cart" aria-label="Cart" onClick={(e) => e.preventDefault()}>Cart</a>
      </header>
      <button id="prev" className="arr" aria-label="Previous drink"><svg viewBox="0 0 24 24" fill="none" stroke="#0b0f18" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg></button>
      <button id="next" className="arr" aria-label="Next drink"><svg viewBox="0 0 24 24" fill="none" stroke="#0b0f18" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg></button>
      <div className="dashes" role="tablist" aria-label="Choose a drink">
        {SLIDES.map((s, i) => <button key={s.tag} className="dash" role="tab" aria-selected={i === 0} aria-label={s.head.join(" ")} />)}
      </div>
    </div>
  );
}
