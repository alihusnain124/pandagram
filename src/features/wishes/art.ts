import type { Occasion } from "./wish";

// Shared geometry for the card illustration, so the on-screen SVG and the downloaded PNG match.
// Everything sits in a 400 x 240 box.
export interface Ray {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  r: number;
  accent: boolean;
}

export const ART = { width: 400, height: 240 };
export const HILLS = {
  width: 400,
  height: 90,
  back: "M0 48C60 14 118 20 176 44S300 74 400 26V90H0Z",
  front: "M0 72C90 40 150 82 236 66S350 48 400 64V90H0Z",
  windows: [
    [70, 60],
    [80, 60],
    [70, 70],
    [80, 70],
    [312, 60],
    [322, 60],
    [322, 70],
  ] as [number, number][],
  houses: "M62 86V54L77 42L92 54V86ZM304 86V54L319 42L334 54V86Z",
};

const round = (n: number) => Math.round(n * 10) / 10;

function burst(cx: number, cy: number, radius: number, count: number, inner = 0.3): Ray[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const reach = radius * [1, 0.68, 0.86][i % 3];
    const x = Math.cos(a);
    const y = Math.sin(a);
    return {
      x1: round(cx + x * radius * inner),
      y1: round(cy + y * radius * inner),
      x2: round(cx + x * reach),
      y2: round(cy + y * reach),
      r: i % 3 === 0 ? 4 : 2.6,
      accent: i % 3 === 1,
    };
  });
}

function heart(cx: number, cy: number, size: number, count: number): Ray[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2;
    const x = (16 * Math.sin(t) ** 3) / 16;
    const y =
      -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
    return {
      x1: round(cx + x * size * 0.72),
      y1: round(cy + y * size * 0.72),
      x2: round(cx + x * size),
      y2: round(cy + y * size),
      r: i % 2 ? 2.6 : 4,
      accent: i % 2 === 1,
    };
  });
}

export function rays(occasion: Occasion): Ray[] {
  if (occasion === "love") return heart(200, 116, 104, 40);
  if (occasion === "birthday")
    return [...burst(200, 112, 84, 24), ...burst(72, 76, 44, 15), ...burst(328, 82, 50, 15)];
  return [...burst(200, 122, 112, 36, 0.5), ...burst(48, 62, 34, 12), ...burst(354, 58, 38, 12)];
}
