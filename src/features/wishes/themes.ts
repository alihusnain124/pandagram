import type { ScreenKind, ThemeId } from "./wish";

export interface Colors {
  bg: string;
  ink: string;
  spark: string;
  accent: string;
}

export interface Theme {
  label: string;
  sky: string;
  hill: string;
  ink: string;
  spark: string;
  accent: string;
  /** Buttons and links on the maker page; white text sits on it. */
  ui: string;
  /** Two more scene palettes, so neighbouring screens never look alike. */
  deep: Colors;
  pop: Colors;
}

const c = (bg: string, ink: string, spark: string, accent: string): Colors => ({
  bg,
  ink,
  spark,
  accent,
});

export const THEME: Record<ThemeId, Theme> = {
  garnet: {
    label: "Garnet",
    ui: "#b3123a",
    sky: "#8a1030",
    hill: "#4d0719",
    ink: "#ffffff",
    spark: "#ff9fb0",
    accent: "#ffdcae",
    deep: c("#35030f", "#ffffff", "#ff7f98", "#ffdcae"),
    pop: c("#ff9fb0", "#4d0719", "#b3133a", "#ffffff"),
  },
  rose: {
    label: "Rose",
    ui: "#cf1c4a",
    sky: "#ffc4d0",
    hill: "#e8405f",
    ink: "#4a0a1c",
    spark: "#d81e3f",
    accent: "#ffffff",
    deep: c("#b81a3f", "#ffffff", "#ffc4d0", "#ffe3b8"),
    pop: c("#ffdf9e", "#4a0a1c", "#d81e3f", "#ffffff"),
  },
  midnight: {
    label: "Midnight",
    ui: "#0f5a6b",
    sky: "#0f4553",
    hill: "#062028",
    ink: "#f1fbfa",
    spark: "#ff7d5e",
    accent: "#9fe3d6",
    deep: c("#051a20", "#f1fbfa", "#ff7d5e", "#9fe3d6"),
    pop: c("#ff8a6e", "#2a0b03", "#0b3440", "#ffffff"),
  },
  sunrise: {
    label: "Sunrise",
    ui: "#b83a1c",
    sky: "#ffb37a",
    hill: "#d4472a",
    ink: "#3d1206",
    spark: "#b3203c",
    accent: "#fff4e6",
    deep: c("#8c1f1a", "#ffffff", "#ffb37a", "#ffe07a"),
    pop: c("#ffd95e", "#3d1206", "#d4472a", "#ffffff"),
  },
  frost: {
    label: "Frost",
    ui: "#2c58ae",
    sky: "#dcedff",
    hill: "#5a86c9",
    ink: "#0f2447",
    spark: "#e2476b",
    accent: "#2f5fb8",
    deep: c("#18336b", "#ffffff", "#ffb8c8", "#a9d0ff"),
    pop: c("#ffb8c8", "#0f2447", "#2f5fb8", "#ffffff"),
  },
};

const PALETTE: Record<ScreenKind, "sky" | "deep" | "pop"> = {
  card: "sky",
  text: "deep",
  photos: "pop",
  notes: "pop",
  question: "sky",
  balloons: "sky",
  stars: "deep",
  scratch: "pop",
  letter: "sky",
  finale: "deep",
  wheel: "deep",
};

/** Shades of a scene's background. Both move away from the text colour, so it stays readable. */
export function shades({ bg, ink, spark }: Colors) {
  const lightText = ink.startsWith("#f");
  return {
    glow: `color-mix(in oklab, ${bg}, ${lightText ? `${spark} 20%` : "white 50%"})`,
    far: `color-mix(in oklab, ${bg}, ${lightText ? "black 16%" : "white 22%"})`,
    near: `color-mix(in oklab, ${bg}, ${lightText ? "black 34%" : "white 42%"})`,
  };
}

export function sceneColors(id: ThemeId, kind: ScreenKind): Colors {
  const theme = THEME[id];
  const palette = PALETTE[kind];
  return palette === "sky"
    ? { bg: theme.sky, ink: theme.ink, spark: theme.spark, accent: theme.accent }
    : theme[palette];
}
