/**
 * Draws the robot's glowing face (512 × 256) on a transparent canvas laid over the visor of
 * the agent picture. Redrawn every frame so the face can blink, look around, talk and change
 * expression. Only the glow is drawn; the visor itself comes from the picture.
 */
export type Expression = "neutral" | "happy" | "wow" | "sad" | "thinking" | "love" | "wink";

export const EXPRESSIONS: Expression[] = ["neutral", "happy", "wow", "sad", "thinking", "love", "wink"];

const W = 512, H = 256;
const L = { x: 128, y: 126 }, R = { x: 386, y: 126 }; // eye centres
const RX = 44, RY = 50; // eye radii
const MY = 200; // mouth line

const COLOR: Record<Expression, string> = {
  neutral: "#5ff2ff", happy: "#6af5ff", wow: "#9ffcff", sad: "#7cb8ff", thinking: "#b7a6ff", love: "#ff86c4", wink: "#6af5ff",
};

export type FaceState = { expression: Expression; open: number; lookX: number; lookY: number; talk: number; t: number };

export function createFaceCanvas() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  return c;
}

function visor(ctx: CanvasRenderingContext2D) {
  const x = 4, y = 4, w = W - 8, h = H - 8, r = 110;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawFace(ctx: CanvasRenderingContext2D, f: FaceState) {
  const col = COLOR[f.expression];
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  // keep the glow inside the visor of the picture
  visor(ctx);
  ctx.clip();

  ctx.shadowColor = col;
  ctx.shadowBlur = 26;
  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const ox = f.lookX * 14, oy = f.lookY * 8;
  const l = { x: L.x + ox, y: L.y + oy }, r = { x: R.x + ox, y: R.y + oy };
  const open = Math.max(0.06, f.open);

  switch (f.expression) {
    case "happy": {
      ctx.lineWidth = 24;
      for (const e of [l, r]) arcUp(ctx, e.x, e.y + 16, RX * 1.2, open);
      blush(ctx, l, r);
      smile(ctx, 1, f.talk);
      break;
    }
    case "wink": {
      ctx.lineWidth = 17;
      arcUp(ctx, l.x, l.y + 14, RX * 0.95);
      oval(ctx, r.x, r.y, RX * 0.9, RY * open);
      glint(ctx, r.x, r.y, open);
      blush(ctx, l, r);
      smile(ctx, 0.9, f.talk);
      break;
    }
    case "wow": {
      const k = 1.18 + Math.sin(f.t * 6) * 0.03;
      for (const e of [l, r]) {
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, RX * k, RX * k * Math.max(0.1, open), 0, 0, Math.PI * 2);
        ctx.fill();
        glint(ctx, e.x, e.y, open, 1.2);
      }
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(W / 2, MY + 2, 15 + f.talk * 4, 17 + f.talk * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      stars(ctx, f.t);
      break;
    }
    case "sad": {
      for (const [e, dir] of [[l, -1], [r, 1]] as const) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(e.x - RX * 1.5, e.y - 6 - dir * 20);
        ctx.lineTo(e.x + RX * 1.5, e.y - 6 + dir * 20);
        ctx.lineTo(e.x + RX * 1.5, e.y + RY * 2);
        ctx.lineTo(e.x - RX * 1.5, e.y + RY * 2);
        ctx.closePath();
        ctx.clip();
        oval(ctx, e.x, e.y + 6, RX * 0.9, RY * 0.85 * open);
        ctx.restore();
      }
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 34, MY + 10);
      ctx.quadraticCurveTo(W / 2, MY - 18 - f.talk * 8, W / 2 + 34, MY + 10);
      ctx.stroke();
      const ty = (f.t * 45) % 70;
      ctx.save();
      ctx.globalAlpha = 1 - ty / 70;
      ctx.fillStyle = "#a9dcff";
      ctx.shadowColor = "#a9dcff";
      tear(ctx, l.x - RX * 0.55, l.y + RY * 0.8 + ty);
      ctx.restore();
      break;
    }
    case "thinking": {
      oval(ctx, l.x, l.y + 10, RX * 0.95, RY * 0.36 * open);
      oval(ctx, r.x + 5, r.y - 6, RX * 0.88, RY * 0.88 * open);
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 30, MY + 4);
      ctx.quadraticCurveTo(W / 2, MY - 2 + Math.sin(f.t * 2) * 3, W / 2 + 30, MY + 8);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.35 + ((Math.sin(f.t * 4 - i * 0.8) + 1) / 2) * 0.65;
        ctx.beginPath();
        ctx.arc(282 + i * 24, 52 - i * 12, 7 + i * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "love": {
      const k = 1 + Math.sin(f.t * 7) * 0.08;
      for (const e of [l, r]) heart(ctx, e.x, e.y + 4, RX * 1.05 * k, open);
      smile(ctx, 1, f.talk);
      break;
    }
    default: {
      // Friendly resting face: bold glowing ^ ^ eyes and a small smile.
      ctx.lineWidth = 24;
      for (const e of [l, r]) arcUp(ctx, e.x, e.y + 16, RX * 1.2, open);
      smile(ctx, 0.8, f.talk);
    }
  }
  ctx.restore();
}

/* --------------------------------- shapes --------------------------------- */

function oval(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, Math.max(2.5, ry), 0, 0, Math.PI * 2);
  ctx.fill();
}

/** ^ shaped happy eye; `open` squashes it flat for a blink. */
function arcUp(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, open = 1) {
  ctx.save();
  ctx.translate(x, y - r * 0.35);
  ctx.scale(1, Math.max(0.12, open));
  ctx.beginPath();
  ctx.arc(0, r * 0.35, r, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

function glint(ctx: CanvasRenderingContext2D, x: number, y: number, open: number, k = 1) {
  if (open < 0.35) return;
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(255,255,255,.95)";
  ctx.beginPath();
  ctx.ellipse(x - RX * 0.3 * k, y - RY * 0.34 * open, 9 * k, 11 * k * open, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + RX * 0.3 * k, y + RY * 0.24 * open, 4 * k, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function blush(ctx: CanvasRenderingContext2D, l: { x: number; y: number }, r: { x: number; y: number }) {
  ctx.save();
  ctx.shadowBlur = 20;
  ctx.shadowColor = "#ff8ccc";
  ctx.fillStyle = "rgba(255,130,200,.6)";
  for (const [e, dx] of [[l, -14], [r, 14]] as const) {
    ctx.beginPath();
    ctx.ellipse(e.x + dx, e.y + RY * 1.05, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function smile(ctx: CanvasRenderingContext2D, k: number, talk: number) {
  const w = 40 * k, y = MY - 10;
  if (talk > 0.04) {
    ctx.beginPath();
    ctx.moveTo(W / 2 - w, y);
    ctx.quadraticCurveTo(W / 2, y + 14 + talk * 34, W / 2 + w, y);
    ctx.quadraticCurveTo(W / 2, y + 6, W / 2 - w, y);
    ctx.fill();
    return;
  }
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(W / 2 - w, y);
  ctx.quadraticCurveTo(W / 2, y + 30 * k, W / 2 + w, y);
  ctx.stroke();
}

function tear(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.quadraticCurveTo(x + 9, y + 2, x, y + 7);
  ctx.quadraticCurveTo(x - 9, y + 2, x, y - 12);
  ctx.fill();
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, open: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.12, open));
  ctx.beginPath();
  ctx.moveTo(0, s * 0.75);
  ctx.bezierCurveTo(-s * 1.25, -s * 0.05, -s * 0.6, -s * 1.05, 0, -s * 0.38);
  ctx.bezierCurveTo(s * 0.6, -s * 1.05, s * 1.25, -s * 0.05, 0, s * 0.75);
  ctx.fill();
  ctx.restore();
}

function stars(ctx: CanvasRenderingContext2D, t: number) {
  ctx.save();
  [[40, 96], [472, 96], [44, 196], [468, 196]].forEach(([px, py], i) => {
    const a = (Math.sin(t * 5 + i * 1.7) + 1) / 2;
    const r = 4 + a * 9;
    ctx.globalAlpha = 0.3 + a * 0.7;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 ? r * 0.35 : r, ang = (k / 8) * Math.PI * 2;
      ctx.lineTo(px + Math.cos(ang) * rr, py + Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}
