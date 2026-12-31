"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { EmptyHint, filled, HAND, HINT, TITLE, useDone, Words, type SceneProps } from "./shared";

const SPIN = 4200;
const LONGEST = 15;

const short = (text: string) => {
  const letters = Array.from(text);
  return letters.length > LONGEST ? `${letters.slice(0, LONGEST - 1).join("")}…` : text;
};

/** A point on the wheel's rim, `deg` clockwise from the top, in a box centred on 0,0. */
function rim(deg: number) {
  const a = (deg * Math.PI) / 180;
  return `${(96 * Math.sin(a)).toFixed(2)} ${(-96 * Math.cos(a)).toFixed(2)}`;
}

/** A wheel of fortune that stops on one of the texts. They can spin as often as they like. */
export function WheelScene({ screen, colors, editing, onDone }: SceneProps) {
  const texts = filled(screen.lines);
  // A wheel needs a few slices, so short lists go round more than once.
  let slices = texts;
  while (slices.length > 0 && slices.length < 4) slices = [...slices, ...slices];
  const angle = 360 / slices.length;

  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const result = spinning || picked === null ? undefined : slices[picked];
  useDone(onDone, result !== undefined, 1200);

  useEffect(() => {
    if (!spinning) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setSpinning(false), still ? 300 : SPIN);
    return () => clearTimeout(timer);
  }, [spinning]);

  function spin() {
    if (spinning || !slices.length) return;
    const pick = Math.floor(Math.random() * slices.length);
    // Stops somewhere inside the slice, never on a line.
    const stop = -(pick + 0.5 + (Math.random() - 0.5) * 0.7) * angle;
    const least = turn + 5 * 360;
    setTurn(least + ((((stop - least) % 360) + 360) % 360));
    setPicked(pick);
    setSpinning(true);
  }

  return (
    <>
      <h2 dir="auto" className={cn(TITLE, "mb-5")}>
        <Words text={screen.title || "Spin the wheel"} />
      </h2>
      {!slices.length && editing && <EmptyHint>Add a text for each slice</EmptyHint>}
      {slices.length > 0 && (
        <div
          className="relative mx-auto aspect-square w-[min(84cqi,30rem,41cqh)]"
          style={{ animation: "pop 600ms ease-out backwards" }}
        >
          <svg
            viewBox="-100 -100 200 200"
            aria-hidden
            className="h-full w-full rounded-full drop-shadow-[0_14px_28px_rgb(0_0_0/0.35)]"
            style={{
              transform: `rotate(${turn}deg)`,
              transition: spinning ? `transform ${SPIN}ms cubic-bezier(.12,.7,.12,1)` : undefined,
            }}
          >
            {slices.map((text, i) => {
              const odd = slices.length % 2 === 1 && i === slices.length - 1;
              return (
                <g key={i}>
                  <path
                    d={`M0 0L${rim(i * angle)}A96 96 0 0 1 ${rim((i + 1) * angle)}Z`}
                    // With an odd number, the last slice gets a colour between its neighbours'.
                    fill={
                      odd
                        ? `color-mix(in oklab, ${colors.spark}, ${colors.accent})`
                        : [colors.spark, colors.accent][i % 2]
                    }
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    transform={`rotate(${(i + 0.5) * angle - 90}) translate(57 0)`}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#3a1620"
                    className="font-hand text-[11px] font-bold"
                  >
                    {short(text)}
                  </text>
                </g>
              );
            })}
            <circle r="96" fill="none" stroke="#fff" strokeWidth="5" />
          </svg>
          <svg
            viewBox="0 0 40 44"
            aria-hidden
            className="absolute -top-[4%] left-1/2 w-[10%] -translate-x-1/2 drop-shadow"
          >
            <path
              d="M20 41 5 9Q3 3 10 3H30Q37 3 35 9Z"
              fill="#fff"
              stroke="#3a1620"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <button
            type="button"
            aria-label="Spin the wheel"
            aria-disabled={spinning}
            onClick={spin}
            className="font-hand absolute inset-0 m-auto size-[24%] cursor-pointer rounded-full bg-white text-[clamp(1.1rem,4.5cqi,1.7rem)] font-bold text-[#3a1620] shadow-[0_4px_14px_rgb(0_0_0/0.35)] ring-current transition-transform outline-none hover:scale-105 focus-visible:ring-4 active:scale-95 aria-disabled:cursor-default"
          >
            Spin
          </button>
        </div>
      )}
      <div role="status" className="mt-5 min-h-16">
        {result !== undefined ? (
          <p dir="auto" className={HAND} style={{ animation: "pop 400ms ease-out" }}>
            {result}
          </p>
        ) : (
          slices.length > 0 && (
            <p className={HINT}>{spinning ? "Round and round…" : "Tap the middle to spin"}</p>
          )
        )}
      </div>
    </>
  );
}
