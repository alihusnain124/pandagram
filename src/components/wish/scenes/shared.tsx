"use client";

import { useEffect } from "react";
import { shades, type Colors } from "@/features/wishes/themes";
import type { Occasion, Screen } from "@/features/wishes/wish";
import { cn } from "@/lib/utils";

export interface SceneProps {
  screen: Screen;
  colors: Colors;
  occasion: Occasion;
  year: number | null;
  to: string;
  from: string;
  /** Shows hints in place of missing content while the wish is being written. */
  editing?: boolean;
  /** Call once the scene has been seen or played, to offer the next one. */
  onDone: () => void;
}

/** Reports the scene as finished `delay` ms after `ready` turns true. */
export function useDone(onDone: () => void, ready: boolean, delay: number) {
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(onDone, delay);
    return () => clearTimeout(timer);
  }, [onDone, ready, delay]);
}

// Sizes follow the scene's own width (cqi), so the editor preview and a desktop screen both fit.
export const TITLE =
  "font-display text-[clamp(1.9rem,8cqi,4rem)] leading-[1.08] text-balance break-words";
export const HAND =
  "font-hand text-[clamp(1.6rem,6.4cqi,2.6rem)] leading-snug font-semibold break-words";
export const HINT = "text-base font-medium opacity-80";

export const HEART =
  "M50 88C10 60 6 34 20 21 32 10 46 17 50 30 54 17 68 10 80 21 94 34 90 60 50 88Z";

export const filled = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean);

// Long texts speed up so nobody waits more than a few seconds for the end.
const wordPace = (text: string, step: number) => Math.min(step, 5000 / text.split(/(\s+)/).length);

/** How long <Words> takes to finish, in ms. */
export const wordsTime = (text: string, step = 80) =>
  text.split(/(\s+)/).length * wordPace(text, step) + 500;

/** Text that arrives word by word. `from` is the delay in ms before the first word. */
export function Words({
  text,
  from = 0,
  step = 80,
  className,
}: {
  text: string;
  from?: number;
  step?: number;
  className?: string;
}) {
  const words = text.split(/(\s+)/);
  const pace = wordPace(text, step);
  return (
    <span className={className}>
      {words.map((word, i) =>
        word.trim() ? (
          <span
            key={i}
            className="inline-block max-w-full"
            style={{ animation: `word-in 500ms ${from + i * pace}ms ease-out backwards` }}
          >
            {word}
          </span>
        ) : (
          <span key={i} className="whitespace-pre-wrap">
            {word}
          </span>
        ),
      )}
    </span>
  );
}

/** A glow behind the content and soft hills along the bottom, for the pandas to sit on. */
export function Backdrop({ colors, flip }: { colors: Colors; flip?: boolean }) {
  const { glow, far, near } = shades(colors);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse 90% 60% at 50% 36%, ${glow}, transparent)`,
        transform: flip ? "scaleX(-1)" : undefined,
      }}
    >
      <svg
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[24%] w-full"
      >
        <path
          d="M0 62C70 4 150 14 215 48S345 78 400 30V100H0Z"
          fill={far}
          style={{ animation: "hill-in 1100ms cubic-bezier(.2,.8,.3,1) backwards" }}
        />
        <path
          d="M0 58C60 44 120 60 190 74S330 84 400 56V100H0Z"
          fill={near}
          style={{ animation: "hill-in 1100ms 150ms cubic-bezier(.2,.8,.3,1) backwards" }}
        />
      </svg>
    </div>
  );
}

const AMBIENCE = {
  hearts: { count: 14, path: HEART, motion: "float-up", start: "100%" },
  petals: {
    count: 18,
    path: "M50 5C85 30 85 70 50 95 15 70 15 30 50 5Z",
    motion: "drift-down",
    start: "-12%",
  },
  stars: {
    count: 46,
    path: "M50 0 58 42 100 50 58 58 50 100 42 58 0 50 42 42Z",
    motion: "twinkle",
    start: null,
  },
} as const;

export type AmbienceKind = keyof typeof AMBIENCE;

/** Slow background movement. Positions come from the index, so server and browser agree. */
export function Ambience({ kind, colors }: { kind: AmbienceKind; colors: string[] }) {
  const { count, path, motion, start } = AMBIENCE[kind];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const spread = (n: number) => (i * n) % 100;
        const size = kind === "stars" ? 6 + (i % 4) * 4 : 16 + (i % 5) * 9;
        const seconds = kind === "stars" ? 2 + (i % 5) : 11 + (i % 6) * 2.5;
        return (
          <svg
            key={i}
            viewBox="0 0 100 100"
            className="absolute"
            style={{
              left: `${spread(37)}%`,
              top: start ?? `${spread(61)}%`,
              width: size,
              fill: colors[i % colors.length],
              opacity: 0.55,
              animation: `${motion} ${seconds}s ${-spread(17) / 4}s ${kind === "stars" ? "ease-in-out" : "linear"} infinite`,
            }}
          >
            <path d={path} />
          </svg>
        );
      })}
    </div>
  );
}

export function EmptyHint({ children }: { children: React.ReactNode }) {
  return <p className={cn(HINT, "mt-4")}>{children}</p>;
}
