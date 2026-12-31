import { ART, HILLS, rays } from "./art";
import { THEME } from "./themes";
import { headline, type Wish } from "./wish";

const W = 1080;
const H = 1350;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (let word of paragraph.split(/\s+/)) {
      while (ctx.measureText(word).width > width) {
        let cut = word.length - 1;
        while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > width) cut--;
        if (line) lines.push(line);
        line = "";
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > width && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/** Draws the greeting card as a 4:5 PNG, sized for WhatsApp status and Instagram. */
export async function wishImage(wish: Wish): Promise<Blob> {
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--face-display") || "serif";
  const hand = css.getPropertyValue("--face-hand") || "cursive";
  // Settled, not all: next/font's fallback faces use local fonts that many phones don't have, and
  // those reject even though the web font itself loaded.
  await Promise.allSettled([
    document.fonts.load(`80px ${display}`, "A"),
    document.fonts.load(`600 60px ${hand}`, "A"),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  const theme = THEME[wish.theme];
  const message = wish.screens.find((s) => s.kind === "card")?.lines[0] ?? "";

  ctx.fillStyle = theme.sky;
  ctx.fillRect(0, 0, W, H);

  const k = 860 / ART.width;
  ctx.save();
  ctx.translate((W - 860) / 2, 30);
  ctx.scale(k, k);
  ctx.lineCap = "round";
  ctx.lineWidth = 2;
  for (const ray of rays(wish.occasion)) {
    ctx.strokeStyle = ctx.fillStyle = ray.accent ? theme.accent : theme.spark;
    ctx.beginPath();
    ctx.moveTo(ray.x1, ray.y1);
    ctx.lineTo(ray.x2, ray.y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ray.x2, ray.y2, ray.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const hk = W / HILLS.width;
  ctx.save();
  ctx.translate(0, H - HILLS.height * hk);
  ctx.scale(hk, hk);
  ctx.fillStyle = theme.hill;
  ctx.globalAlpha = 0.55;
  ctx.fill(new Path2D(HILLS.back));
  ctx.globalAlpha = 1;
  ctx.fill(new Path2D(HILLS.houses));
  ctx.fill(new Path2D(HILLS.front));
  ctx.fillStyle = theme.accent;
  for (const [x, y] of HILLS.windows) ctx.fillRect(x, y - 4, 5, 6);
  ctx.restore();

  ctx.fillStyle = theme.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (wish.occasion === "newyear") {
    ctx.font = `92px ${display}`;
    ctx.fillText(String(wish.year), W / 2, 30 + 122 * k);
  }

  // Shrink the text until title, message and signature all fit between the art and the hills.
  const top = 570;
  const room = H - HILLS.height * hk - top;
  for (let size = 1; ; size -= 0.05) {
    const big = 84 * size;
    const small = 58 * size;
    ctx.font = `${big}px ${display}`;
    const title = wrap(ctx, headline(wish), W - 160);
    ctx.font = `600 ${small}px ${hand}`;
    const body = wrap(ctx, message, W - 200);
    const height = (title.length * big + body.length * small) * 1.15 + small * 2.2;
    if (height > room && size > 0.3) continue;

    let y = top + Math.max(0, (room - height) / 2) + big / 2;
    ctx.font = `${big}px ${display}`;
    for (const line of title) {
      ctx.fillText(line, W / 2, y);
      y += big * 1.15;
    }
    y += small * 0.4;
    ctx.font = `600 ${small}px ${hand}`;
    for (const line of body) {
      ctx.fillText(line, W / 2, y);
      y += small * 1.15;
    }
    if (wish.from) ctx.fillText(`From ${wish.from}`, W / 2, y + small * 0.5);
    break;
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not make image"))), "image/png"),
  );
}
