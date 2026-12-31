"use client";

import { useEffect, useState } from "react";
import { ART, rays } from "@/features/wishes/art";
import { headline } from "@/features/wishes/wish";
import { cn } from "@/lib/utils";
import { Fireworks } from "../Fireworks";
import { filled, HAND, TITLE, useDone, Words, wordsTime, type SceneProps } from "./shared";

export function CardScene({ screen, colors, occasion, year, to, onDone }: SceneProps) {
  useDone(onDone, true, 1900 + wordsTime(screen.lines[0] ?? ""));
  return (
    <>
      <svg
        viewBox={`0 0 ${ART.width} ${ART.height}`}
        className="mx-auto max-h-[36cqh] w-full max-w-xl overflow-visible"
        aria-hidden
      >
        {/* Keyed so the firework goes off again when the occasion changes. */}
        <g key={occasion} strokeWidth={2} strokeLinecap="round">
          {rays(occasion).map((r, i) => (
            <g
              key={i}
              stroke={r.accent ? colors.accent : colors.spark}
              fill={r.accent ? colors.accent : colors.spark}
              style={{
                animation: `ray-in 900ms ${500 + (i % 6) * 60}ms cubic-bezier(.2,.8,.3,1) backwards`,
                transformOrigin: "50% 50%",
              }}
            >
              <line x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />
              <circle
                cx={r.x2}
                cy={r.y2}
                r={r.r}
                stroke="none"
                style={{
                  animation: `twinkle ${1.6 + (i % 4) * 0.5}s ${i * 90}ms ease-in-out infinite`,
                  transformBox: "fill-box",
                  transformOrigin: "center",
                }}
              />
            </g>
          ))}
        </g>
        {occasion === "newyear" && year && (
          <text
            x={200}
            y={135}
            textAnchor="middle"
            fill={colors.ink}
            className="font-display"
            fontSize={40}
          >
            {year}
          </text>
        )}
      </svg>
      <h2 dir="auto" className={cn(TITLE, "mt-3")}>
        <Words text={headline({ occasion, to })} from={900} step={160} />
      </h2>
      <p dir="auto" className={cn(HAND, "mx-auto mt-4 max-w-2xl")}>
        <Words text={screen.lines[0] ?? ""} from={1600} />
      </p>
    </>
  );
}

export function TextScene({ screen, colors, editing, onDone }: SceneProps) {
  const lines = filled(screen.lines);
  // Each text starts after the previous one has been read.
  const starts = lines.map(
    (_, i) => 700 + lines.slice(0, i).reduce((ms, l) => ms + 500 + l.split(/\s+/).length * 90, 0),
  );
  useDone(onDone, true, (starts.at(-1) ?? 0) + wordsTime(lines.at(-1) ?? "", 150) + 400);
  return (
    <>
      {(screen.title || (editing && !lines.length)) && (
        <h2 dir="auto" className={cn(HAND, "mb-8")} style={{ color: colors.accent }}>
          <Words text={screen.title || "Your texts go here"} />
        </h2>
      )}
      <div className="mx-auto max-w-3xl space-y-7">
        {lines.map((line, i) => (
          <p key={i} dir="auto" className={TITLE}>
            <Words text={line} from={starts[i]} step={150} />
          </p>
        ))}
      </div>
    </>
  );
}

export function LetterScene({ screen, to, from, onDone }: SceneProps) {
  useDone(onDone, true, 1500 + wordsTime(screen.lines[0] ?? "", 110));
  return (
    <div
      className="mx-auto max-w-xl origin-top bg-white px-[8cqi] py-10 text-start text-[#3a1620] shadow-[0_24px_60px_rgb(43_11_22/0.35)] sm:px-12"
      style={{ animation: "unfold 1100ms cubic-bezier(.2,.8,.3,1) backwards" }}
    >
      <h2 dir="auto" className={HAND}>
        {screen.title || (to ? `Dear ${to},` : "Dear you,")}
      </h2>
      <p
        dir="auto"
        className="font-hand mt-4 text-[clamp(1.4rem,5.2cqi,1.9rem)] leading-relaxed font-semibold break-words"
      >
        <Words text={screen.lines[0] ?? ""} from={1000} step={110} />
      </p>
      {from && (
        <p dir="auto" className={cn(HAND, "mt-6 text-end")}>
          {from}
        </p>
      )}
    </div>
  );
}

export function FinaleScene({
  screen,
  colors,
  occasion,
  year,
  to,
  from,
  editing,
  onDone,
}: SceneProps) {
  const [count, setCount] = useState(editing ? 0 : 3);
  useEffect(() => {
    if (!count) return;
    const timer = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(timer);
  }, [count]);

  useDone(onDone, count === 0, 3000);

  if (count) {
    return (
      <p
        key={count}
        className="font-display text-[clamp(9rem,55cqi,20rem)] leading-none"
        style={{ color: colors.spark, animation: "pop 500ms ease-out" }}
      >
        {count}
      </p>
    );
  }
  return (
    <>
      <Fireworks
        colors={[colors.spark, colors.accent]}
        hearts={occasion === "love"}
        shots={editing ? 2 : 14}
      />
      <div className="relative">
        {occasion === "newyear" && year && (
          <p
            className="font-display text-[clamp(6rem,34cqi,17rem)] leading-none"
            style={{ color: colors.spark, animation: "pop 700ms ease-out" }}
          >
            {year}
          </p>
        )}
        <h2 dir="auto" className={cn(TITLE, "mt-3")}>
          <Words text={screen.title || headline({ occasion, to })} from={500} step={160} />
        </h2>
        <p dir="auto" className={cn(HAND, "mt-4")}>
          <Words text={screen.lines[0] ?? ""} from={1200} />
        </p>
        {from && (
          <p dir="auto" className={cn(HAND, "mt-4")} style={{ color: colors.accent }}>
            <Words text={`From ${from}`} from={1900} />
          </p>
        )}
      </div>
    </>
  );
}
