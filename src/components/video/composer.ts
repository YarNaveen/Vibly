"use client";
/**
 * Browser video editing engine. Assembles a storyboard into a finished advertisement on a
 * <canvas>: real product photos with camera motion (Ken Burns), AI-generated clips, animated
 * text, offer card, branded end card, a synthesized music bed and optional voice-over. Exported
 * with MediaRecorder (MP4 where the browser supports it, otherwise WebM). A server-side FFmpeg
 * worker can replace this later without changing the storyboard format.
 */
export type ComposerScene = {
  duration: number; kind: "hero" | "detail" | "lifestyle" | "offer" | "endcard"; text: string; subtext: string;
  animation: "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "fade"; mediaUrl: string | null; mediaType: "image" | "video" | null;
};
export type ComposerSettings = {
  width: number; height: number; colors: { primary: string; secondary: string; accent: string }; headingFont: string; bodyFont: string;
  logoUrl: string | null; businessName: string; contact: string; cta: string; music: "none" | "luxury" | "upbeat" | "calm"; voiceUrl: string | null;
};
type Media = HTMLImageElement | HTMLVideoElement;

const FONT_VARS: Record<string, string> = {
  "Playfair Display": "--font-playfair", "Cormorant Garamond": "--font-cormorant", Poppins: "--font-poppins", Montserrat: "--font-montserrat",
  "Bebas Neue": "--font-bebas", Inter: "--font-inter", "Plus Jakarta Sans": "--font-jakarta",
};
function resolveFont(name: string) {
  const v = FONT_VARS[name];
  const val = v ? getComputedStyle(document.documentElement).getPropertyValue(v).trim() : "";
  return val || `${name}, sans-serif`;
}
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("Could not load image " + url));
    img.src = url;
  });
}
function loadVideo(url: string) {
  return new Promise<HTMLVideoElement>((res, rej) => {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.loop = true;
    v.preload = "auto";
    v.oncanplay = () => res(v);
    v.onerror = () => rej(new Error("Could not load video " + url));
    v.src = url;
  });
}

export class VideoComposer {
  private ctx: CanvasRenderingContext2D;
  private media = new Map<string, Media>();
  private logo: HTMLImageElement | null = null;
  private heading = "serif";
  private body = "sans-serif";
  private raf = 0;
  private running = false;
  private audioCtx: AudioContext | null = null;
  private voice: HTMLAudioElement | null = null;
  private stopMusic: (() => void) | null = null;
  private currentScene = -1;

  constructor(private canvas: HTMLCanvasElement, private scenes: ComposerScene[], private s: ComposerSettings) {
    canvas.width = s.width;
    canvas.height = s.height;
    this.ctx = canvas.getContext("2d")!;
  }

  get duration() {
    return this.scenes.reduce((a, s) => a + s.duration, 0);
  }

  async load() {
    this.heading = resolveFont(this.s.headingFont);
    this.body = resolveFont(this.s.bodyFont);
    await document.fonts.ready;
    for (const sc of this.scenes) {
      if (!sc.mediaUrl || this.media.has(sc.mediaUrl)) continue;
      this.media.set(sc.mediaUrl, sc.mediaType === "video" ? await loadVideo(sc.mediaUrl) : await loadImage(sc.mediaUrl));
    }
    if (this.s.logoUrl) this.logo = await loadImage(this.s.logoUrl).catch(() => null);
    this.drawFrame(0.01);
  }

  /** Real-time playback; resolves when finished or stopped. */
  play(onProgress?: (t: number) => void, withAudio = true): Promise<void> {
    return new Promise((resolve) => {
      this.stop();
      this.running = true;
      this.currentScene = -1;
      if (withAudio) this.startAudio(false);
      const start = performance.now();
      const tick = () => {
        if (!this.running) return resolve();
        const t = (performance.now() - start) / 1000;
        if (t >= this.duration) {
          this.drawFrame(this.duration - 0.001);
          this.stop();
          onProgress?.(1);
          return resolve();
        }
        this.drawFrame(t);
        onProgress?.(t / this.duration);
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    });
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.stopMusic?.();
    this.stopMusic = null;
    if (this.voice) { this.voice.pause(); this.voice = null; }
    for (const m of this.media.values()) if (m instanceof HTMLVideoElement) m.pause();
    if (this.audioCtx) { void this.audioCtx.close(); this.audioCtx = null; }
  }

  /** Records the advertisement. Must stay in a visible tab (browsers throttle hidden tabs). */
  async record(onProgress?: (p: number) => void): Promise<{ blob: Blob; mime: string }> {
    const fps = 30;
    const stream = this.canvas.captureStream(fps);
    const audioDest = this.startAudio(true);
    // A suspended AudioContext feeds the recorder no audio samples, and the MP4 muxer then
    // squeezes the whole video into a fraction of its real length. Make sure audio is running,
    // and if the browser refuses, record without the audio track rather than a broken file.
    let audioOk = false;
    if (audioDest && this.audioCtx) {
      if (this.audioCtx.state !== "running") await Promise.race([this.audioCtx.resume(), new Promise((r) => setTimeout(r, 1500))]);
      audioOk = this.audioCtx.state === "running";
    }
    if (audioDest && audioOk) for (const tr of audioDest.stream.getAudioTracks()) stream.addTrack(tr);
    const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mime = types.find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((r) => (rec.onstop = () => r()));
    rec.start(250);
    // Playback drives the frames; audio was already started above so don't start it twice.
    await this.play(onProgress, false);
    await new Promise((r) => setTimeout(r, 300));
    rec.stop();
    await done;
    stream.getTracks().forEach((t) => t.stop());
    this.stop();
    const base = mime.split(";")[0];
    return { blob: new Blob(chunks, { type: base }), mime: base };
  }

  /* ---------------- audio ---------------- */
  private startAudio(forRecording: boolean): MediaStreamAudioDestinationNode | null {
    if (this.s.music === "none" && !this.s.voiceUrl) return null;
    const ac = new AudioContext();
    this.audioCtx = ac;
    const dest = ac.createMediaStreamDestination();
    const master = ac.createGain();
    master.gain.value = 0.9;
    master.connect(dest);
    if (!forRecording) master.connect(ac.destination);
    else master.connect(ac.destination);
    if (this.s.music !== "none") this.stopMusic = this.synthMusic(ac, master, this.s.music);
    if (this.s.voiceUrl) {
      const a = new Audio(this.s.voiceUrl);
      a.crossOrigin = "anonymous";
      const src = ac.createMediaElementSource(a);
      src.connect(master);
      setTimeout(() => a.play().catch(() => {}), 400);
      this.voice = a;
    }
    return dest;
  }

  /** A soft royalty-free pad + pulse generated in the browser (no licensing issues). */
  private synthMusic(ac: AudioContext, out: AudioNode, mood: "luxury" | "upbeat" | "calm") {
    const chords = mood === "upbeat" ? [[261.6, 329.6, 392], [293.7, 370, 440], [220, 277.2, 329.6], [246.9, 311.1, 370]] : mood === "luxury" ? [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]] : [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
    const bar = mood === "upbeat" ? 1.6 : 2.4;
    const bus = ac.createGain();
    bus.gain.value = mood === "upbeat" ? 0.09 : 0.07;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = mood === "upbeat" ? 2400 : 1400;
    bus.connect(filter).connect(out);
    const total = this.duration + 1;
    const t0 = ac.currentTime + 0.05;
    const nodes: OscillatorNode[] = [];
    for (let i = 0; i * bar < total; i++) {
      const chord = chords[i % chords.length];
      const st = t0 + i * bar;
      for (const f of chord) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = mood === "upbeat" ? "triangle" : "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0, st);
        g.gain.linearRampToValueAtTime(0.5, st + 0.3);
        g.gain.linearRampToValueAtTime(0.35, st + bar * 0.7);
        g.gain.linearRampToValueAtTime(0, st + bar + 0.2);
        o.connect(g).connect(bus);
        o.start(st);
        o.stop(st + bar + 0.3);
        nodes.push(o);
      }
      if (mood === "upbeat") {
        for (let b = 0; b < 4; b++) {
          const k = ac.createOscillator();
          const kg = ac.createGain();
          const kt = st + (b * bar) / 4;
          k.frequency.setValueAtTime(120, kt);
          k.frequency.exponentialRampToValueAtTime(40, kt + 0.15);
          kg.gain.setValueAtTime(0.9, kt);
          kg.gain.exponentialRampToValueAtTime(0.001, kt + 0.2);
          k.connect(kg).connect(bus);
          k.start(kt);
          k.stop(kt + 0.25);
          nodes.push(k);
        }
      }
    }
    // Fade out at the end.
    bus.gain.setValueAtTime(bus.gain.value, t0 + Math.max(0, this.duration - 1.2));
    bus.gain.linearRampToValueAtTime(0, t0 + this.duration);
    return () => nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
  }

  /* ---------------- drawing ---------------- */
  drawFrame(t: number) {
    let acc = 0;
    let idx = 0;
    for (; idx < this.scenes.length; idx++) {
      if (t < acc + this.scenes[idx].duration) break;
      acc += this.scenes[idx].duration;
    }
    idx = Math.min(idx, this.scenes.length - 1);
    const sc = this.scenes[idx];
    const lt = t - acc;
    const p = lt / sc.duration;
    if (idx !== this.currentScene) {
      this.currentScene = idx;
      const m = sc.mediaUrl ? this.media.get(sc.mediaUrl) : null;
      if (m instanceof HTMLVideoElement) { m.currentTime = 0; m.play().catch(() => {}); }
    }
    const { ctx } = this;
    const { width: W, height: H } = this.s;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (sc.kind === "endcard") this.drawEndcard(lt, sc);
    else {
      this.drawBackground(sc, p);
      if (sc.kind === "offer") this.drawOffer(lt, sc);
      else this.drawCaption(lt, sc);
      this.drawLogoBug();
    }
    // Scene transitions: quick fade through black.
    const fadeIn = Math.max(0, 1 - lt / 0.3);
    const fadeOut = Math.max(0, 1 - (sc.duration - lt) / 0.25);
    const a = Math.max(idx === 0 ? fadeIn : fadeIn * 0.8, idx === this.scenes.length - 1 ? 0 : fadeOut * 0.8);
    if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  private drawBackground(sc: ComposerScene, p: number) {
    const { ctx } = this;
    const { width: W, height: H, colors } = this.s;
    const m = sc.mediaUrl ? this.media.get(sc.mediaUrl) : null;
    if (!m) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, colors.secondary);
      g.addColorStop(1, colors.primary);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) {
        const x = W * (0.2 + 0.6 * ((i * 0.37 + p * 0.3) % 1));
        const y = H * (0.2 + 0.6 * ((i * 0.61 + p * 0.2) % 1));
        const r = ctx.createRadialGradient(x, y, 0, x, y, W * 0.5);
        r.addColorStop(0, colors.accent + "55");
        r.addColorStop(1, colors.accent + "00");
        ctx.fillStyle = r;
        ctx.fillRect(0, 0, W, H);
      }
      return;
    }
    const mw = m instanceof HTMLVideoElement ? m.videoWidth : m.naturalWidth;
    const mh = m instanceof HTMLVideoElement ? m.videoHeight : m.naturalHeight;
    if (!mw || !mh) return;
    const e = ease(p);
    let scale = 1, dx = 0;
    if (m instanceof HTMLImageElement) {
      if (sc.animation === "zoom-in") scale = 1 + 0.14 * e;
      else if (sc.animation === "zoom-out") scale = 1.14 - 0.14 * e;
      else if (sc.animation === "pan-left") { scale = 1.12; dx = (0.5 - e) * 0.08 * W; }
      else if (sc.animation === "pan-right") { scale = 1.12; dx = (e - 0.5) * 0.08 * W; }
      else scale = 1.04;
    }
    // Blurred fill behind a "contain" photo so product shots are never cropped badly.
    const coverS = Math.max(W / mw, H / mh);
    ctx.save();
    ctx.filter = "blur(40px) brightness(0.6)";
    ctx.drawImage(m, (W - mw * coverS * 1.1) / 2, (H - mh * coverS * 1.1) / 2, mw * coverS * 1.1, mh * coverS * 1.1);
    ctx.restore();
    const portraitPhoto = mh >= mw * 0.9;
    const fitS = (portraitPhoto ? coverS : Math.min(W / mw, H / mh) * 1.0) * scale;
    const dw = mw * fitS, dh = mh * fitS;
    ctx.drawImage(m, (W - dw) / 2 + dx, (H - dh) / 2, dw, dh);
    const grad = ctx.createLinearGradient(0, H * 0.45, 0, H);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.75)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  private wrap(text: string, maxW: number) {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (this.ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  private drawCaption(lt: number, sc: ComposerScene) {
    const { ctx } = this;
    const { width: W, height: H, colors } = this.s;
    const u = W / 1080;
    const a = ease((lt - 0.2) / 0.6);
    if (a <= 0 || !sc.text) return;
    const size = (sc.text.length > 26 ? 78 : 96) * u;
    ctx.font = `700 ${size}px ${this.heading}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const lines = this.wrap(sc.text, W * 0.84);
    const baseY = H * 0.8 - (lines.length - 1) * size * 1.05;
    ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 24 * u;
    ctx.fillStyle = "#fff";
    lines.forEach((l, i) => ctx.fillText(l, W / 2, baseY + i * size * 1.05 + (1 - a) * 40 * u));
    ctx.shadowBlur = 0;
    ctx.fillStyle = colors.accent;
    ctx.fillRect(W / 2 - 60 * u * a, baseY + lines.length * size * 1.05 - size * 0.55, 120 * u * a, 6 * u);
    if (sc.subtext) {
      ctx.font = `500 ${38 * u}px ${this.body}`;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillText(sc.subtext, W / 2, baseY + lines.length * size * 1.05 + 40 * u);
    }
    ctx.globalAlpha = 1;
  }

  private drawOffer(lt: number, sc: ComposerScene) {
    const { ctx } = this;
    const { width: W, height: H, colors } = this.s;
    const u = W / 1080;
    const slide = ease(lt / 0.5);
    const bw = W * 0.86, bh = Math.min(H * 0.34, 560 * u);
    const x = -bw + (W - bw) / 2 * 1 + bw * slide;
    const y = (H - bh) / 2;
    ctx.save();
    ctx.translate(x + bw / 2, y + bh / 2);
    ctx.rotate(-0.04);
    const pop = 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, (lt - 0.5) / 0.4)) * Math.PI);
    ctx.scale(pop, pop);
    ctx.fillStyle = colors.primary;
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 40 * u;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 36 * u);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 6 * u;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const text = sc.text || "Special offer";
    let size = 110 * u;
    ctx.font = `800 ${size}px ${this.heading}`;
    let lines = this.wrap(text, bw * 0.86);
    while (lines.length > 3 && size > 50 * u) { size -= 8 * u; ctx.font = `800 ${size}px ${this.heading}`; lines = this.wrap(text, bw * 0.86); }
    const startY = -((lines.length - 1) * size * 1.05) / 2 - (sc.subtext ? 24 * u : 0);
    lines.forEach((l, i) => ctx.fillText(l, 0, startY + i * size * 1.05));
    if (sc.subtext) {
      ctx.font = `500 ${36 * u}px ${this.body}`;
      ctx.fillStyle = colors.accent;
      ctx.fillText(sc.subtext, 0, startY + lines.length * size * 1.05 + 10 * u);
    }
    ctx.restore();
  }

  private drawEndcard(lt: number, sc: ComposerScene) {
    const { ctx } = this;
    const { width: W, height: H, colors } = this.s;
    const u = W / 1080;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, colors.secondary);
    g.addColorStop(1, colors.primary);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const r = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, W * 0.7);
    r.addColorStop(0, colors.accent + "44");
    r.addColorStop(1, colors.accent + "00");
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, W, H);
    const a = ease(lt / 0.6);
    ctx.globalAlpha = a;
    let y = H * 0.38;
    if (this.logo) {
      const lh = 180 * u * (0.8 + 0.2 * a);
      const lw = (this.logo.naturalWidth / this.logo.naturalHeight) * lh;
      ctx.drawImage(this.logo, (W - lw) / 2, y - lh, lw, lh);
      y += 40 * u;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${100 * u}px ${this.heading}`;
    for (const [i, l] of this.wrap(sc.text || this.s.businessName, W * 0.86).entries()) ctx.fillText(l, W / 2, y + 90 * u + i * 105 * u);
    const lines = this.wrap(sc.text || this.s.businessName, W * 0.86).length;
    y += 90 * u + lines * 105 * u;
    ctx.font = `500 ${40 * u}px ${this.body}`;
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    const contact = sc.subtext || this.s.contact;
    if (contact) for (const [i, l] of this.wrap(contact, W * 0.8).entries()) ctx.fillText(l, W / 2, y + i * 50 * u);
    const cta = this.s.cta;
    if (cta) {
      const b = ease((lt - 0.5) / 0.5);
      ctx.globalAlpha = a * b;
      ctx.font = `800 ${44 * u}px ${this.body}`;
      const tw = ctx.measureText(cta).width + 90 * u;
      const by = y + 130 * u;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.roundRect(W / 2 - tw / 2, by - 50 * u, tw, 100 * u, 50 * u);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.textBaseline = "middle";
      ctx.fillText(cta, W / 2, by);
    }
    ctx.globalAlpha = 1;
  }

  private drawLogoBug() {
    if (!this.logo) return;
    const u = this.s.width / 1080;
    const h = 80 * u;
    const w = (this.logo.naturalWidth / this.logo.naturalHeight) * h;
    this.ctx.globalAlpha = 0.9;
    this.ctx.drawImage(this.logo, 50 * u, 50 * u, w, h);
    this.ctx.globalAlpha = 1;
  }
}

export const VIDEO_FORMATS = {
  "9:16": { width: 720, height: 1280, label: "Reel / Story 9:16" },
  "1:1": { width: 1080, height: 1080, label: "Feed 1:1" },
  "4:5": { width: 1080, height: 1350, label: "Feed 4:5" },
  "16:9": { width: 1280, height: 720, label: "YouTube / Facebook 16:9" },
} as const;
