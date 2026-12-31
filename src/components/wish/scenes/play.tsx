"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Fireworks } from "../Fireworks";
import { Panda, type Mood } from "../Panda";
import { Polaroid } from "./photos";
import {
  EmptyHint,
  filled,
  HAND,
  HEART,
  HINT,
  TITLE,
  useDone,
  Words,
  type SceneProps,
} from "./shared";

const toggleOn = (list: number[], i: number) => (list.includes(i) ? list : [...list, i]);

export function BalloonsScene({ screen, colors, editing, onDone }: SceneProps) {
  const [popped, setPopped] = useState<number[]>([]);
  const texts = filled(screen.lines);
  useDone(onDone, texts.length > 0 && popped.length === texts.length, 900);
  const fills = [colors.spark, colors.accent];
  return (
    <>
      <h2 dir="auto" className={cn(TITLE, "mb-6")}>
        <Words text={screen.title || "Pop the balloons"} />
      </h2>
      {!texts.length && editing && <EmptyHint>Add a text for each balloon</EmptyHint>}
      <ul className="mx-auto flex max-w-2xl flex-wrap justify-center gap-x-3 gap-y-2">
        {texts.map((text, i) => (
          <li
            key={i}
            className="flex min-h-[max(8rem,19cqh)] w-[min(40cqi,13rem)] items-center justify-center"
            style={{ animation: `rise-in 1500ms ${i * 220}ms cubic-bezier(.2,.8,.3,1) backwards` }}
          >
            {popped.includes(i) ? (
              <p
                dir="auto"
                className={cn(
                  HAND,
                  "w-full rounded-2xl bg-white px-3 py-4 leading-tight text-[#3a1620] shadow-[0_10px_24px_rgb(43_11_22/0.25)]",
                )}
                style={{ animation: "pop 350ms ease-out", rotate: `${i % 2 ? 3 : -3}deg` }}
              >
                {text}
              </p>
            ) : (
              <button
                type="button"
                aria-label={`Pop balloon ${i + 1}`}
                onClick={() => setPopped(toggleOn(popped, i))}
                className="h-[max(8rem,19cqh)] cursor-pointer rounded-full outline-none focus-visible:ring-4"
              >
                <svg
                  viewBox="0 0 100 150"
                  className="h-full"
                  aria-hidden
                  style={{
                    animation: `bob ${3 + (i % 3) * 0.6}s ${-i * 0.8}s ease-in-out infinite`,
                  }}
                >
                  <path
                    d="M50 108Q42 125 52 150"
                    fill="none"
                    stroke={colors.ink}
                    strokeWidth="1.5"
                  />
                  <path d="M50 102 42 113H58Z" fill={fills[i % 2]} />
                  <path
                    d="M50 4C80 4 92 28 90 50 87 80 64 104 50 104S13 80 10 50C8 28 20 4 50 4Z"
                    fill={fills[i % 2]}
                  />
                  <path
                    d="M26 44C26 30 33 21 42 18"
                    fill="none"
                    stroke="#fff"
                    strokeOpacity="0.7"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className={cn(HINT, "mt-3")} role="status">
        {popped.length < texts.length ? "Pop them all" : texts.length ? "All yours." : ""}
      </p>
    </>
  );
}

// Points on the same heart outline the stars sit on, in a 100 x 100 box.
function heartPoint(t: number) {
  const a = t * Math.PI * 2;
  const x = 16 * Math.sin(a) ** 3;
  const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
  return { x: Number((50 + x * 2.6).toFixed(2)), y: Number((46 - y * 2.6).toFixed(2)) };
}
const OUTLINE = `M${Array.from({ length: 60 }, (_, i) => heartPoint(i / 60))
  .map((p) => `${p.x} ${p.y}`)
  .join("L")}Z`;

export function StarsScene({ screen, colors, editing, onDone }: SceneProps) {
  const [lit, setLit] = useState<number[]>([]);
  const texts = filled(screen.lines);
  const done = texts.length > 0 && lit.length === texts.length;
  useDone(onDone, done, 2000);
  // Half a step off the top keeps stars away from the notch and tip, where they'd crowd the text.
  const points = texts.map((_, i) => heartPoint((i + 0.5) / texts.length));
  const latest = lit.at(-1);
  return (
    <>
      <h2 dir="auto" className={TITLE}>
        <Words text={screen.title || "Light the stars"} />
      </h2>
      {!texts.length && editing && <EmptyHint>Add a text for each star</EmptyHint>}
      <div className="relative mx-auto mt-2 aspect-square w-[min(88cqi,32rem,50cqh)]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <path
            d={OUTLINE}
            fill={done ? colors.spark : "none"}
            fillOpacity={0.22}
            stroke={colors.ink}
            strokeOpacity={0.35}
            strokeWidth="0.5"
            strokeDasharray="1 2.5"
            className="transition-all duration-1000"
          />
          {done && (
            <path
              d={OUTLINE}
              pathLength={1}
              fill="none"
              stroke={colors.accent}
              strokeWidth="1.2"
              strokeDasharray="1"
              style={{ animation: "draw 1800ms ease-in-out" }}
            />
          )}
        </svg>
        {points.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Star ${i + 1}`}
            aria-pressed={lit.includes(i)}
            onClick={() => setLit([...lit.filter((n) => n !== i), i])}
            className="absolute size-14 -translate-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-4"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animation: `star-in 900ms ${300 + i * 200}ms cubic-bezier(.2,.8,.3,1) backwards`,
            }}
          >
            <svg
              viewBox="0 0 100 100"
              aria-hidden
              className="h-full w-full p-1.5"
              style={{
                animation: lit.includes(i)
                  ? "pop 400ms ease-out"
                  : `seal-beat ${1.6 + i * 0.2}s ease-in-out infinite`,
              }}
            >
              <path
                d="M50 6 61 38 95 39 68 59 78 92 50 72 22 92 32 59 5 39 39 38Z"
                fill={lit.includes(i) ? colors.accent : "transparent"}
                stroke={colors.accent}
                strokeWidth="6"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
        <p
          key={latest}
          dir="auto"
          role="status"
          className={cn(
            HAND,
            "pointer-events-none absolute inset-x-[24%] top-[42%] -translate-y-1/2 leading-tight",
          )}
        >
          {latest === undefined ? (
            texts.length ? (
              "Touch a star"
            ) : (
              ""
            )
          ) : (
            <Words text={texts[latest]} />
          )}
        </p>
      </div>
    </>
  );
}

export function ScratchScene({ screen, colors, onDone }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const { spark, accent } = colors;

  useDone(onDone, open, 1200);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    el.width = el.clientWidth;
    el.height = el.clientHeight;
    ctx.fillStyle = spark;
    ctx.fillRect(0, 0, el.width, el.height);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.35;
    const heart = new Path2D(HEART);
    for (let y = 0, row = 0; y < el.height; y += 44, row++) {
      for (let x = row % 2 ? -22 : 0; x < el.width; x += 44) {
        ctx.setTransform(0.24, 0, 0, 0.24, x + 10, y + 10);
        ctx.fill(heart);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 52;
    ctx.lineCap = "round";
  }, [spark, accent]);

  function scratch(e: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx || (e.pointerType === "mouse" && !e.buttons)) return;
    const box = e.currentTarget.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    const before = last.current ?? at;
    ctx.beginPath();
    ctx.moveTo(before.x, before.y);
    ctx.lineTo(at.x + 0.1, at.y);
    ctx.stroke();
    last.current = at;
  }

  function lift(e: React.PointerEvent<HTMLCanvasElement>) {
    last.current = null;
    const { width, height } = e.currentTarget;
    const data = e.currentTarget.getContext("2d")?.getImageData(0, 0, width, height).data;
    if (!data) return;
    let clear = 0;
    let seen = 0;
    // Every 64th pixel is plenty for a rough share.
    for (let i = 3; i < data.length; i += 256, seen++) if (data[i] === 0) clear++;
    if (clear / seen > 0.4) setOpen(true);
  }

  return (
    <>
      <h2 dir="auto" className={cn(TITLE, "mb-7")}>
        <Words text={screen.title || "Scratch here"} />
      </h2>
      <div
        className="relative mx-auto flex min-h-64 max-w-lg items-center justify-center overflow-hidden rounded-3xl bg-white p-8 text-[#3a1620] shadow-[0_18px_44px_rgb(43_11_22/0.3)]"
        style={{ animation: "flip-in 900ms 250ms cubic-bezier(.2,.8,.3,1) backwards" }}
      >
        <p dir="auto" className={cn(HAND, "min-w-0")} aria-hidden={!open}>
          {screen.lines[0]}
        </p>
        <canvas
          ref={canvas}
          aria-hidden
          className={cn(
            "absolute inset-0 h-full w-full cursor-grab touch-none transition-opacity duration-700",
            open && "pointer-events-none opacity-0",
          )}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={lift}
          // Scratching sideways must not turn the page.
          onTouchStart={(e) => e.stopPropagation()}
        />
      </div>
      <div className="mt-4 flex min-h-11 items-center justify-center gap-2">
        {!open && (
          <>
            <span className={HINT}>Scratch with your finger, or</span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="min-h-11 cursor-pointer rounded px-1 font-semibold underline underline-offset-4 outline-none focus-visible:ring-4"
            >
              just show me
            </button>
          </>
        )}
      </div>
      {open && <Fireworks colors={[spark, colors.ink]} hearts shots={3} />}
    </>
  );
}

export function NotesScene({ screen, colors, editing, onDone }: SceneProps) {
  const [turned, setTurned] = useState<number[]>([]);
  const notes = filled(screen.lines);
  useDone(onDone, notes.length > 0 && turned.length === notes.length, 1200);
  return (
    <>
      <h2 dir="auto" className={cn(TITLE, "mb-7")}>
        <Words text={screen.title || "A few little things"} />
      </h2>
      {!notes.length && editing && <EmptyHint>Add a text for each card</EmptyHint>}
      <ul className="mx-auto grid max-w-2xl grid-cols-2 gap-3 @xl:grid-cols-3">
        {notes.map((note, i) => (
          <li
            key={i}
            className="h-40 perspective-distant"
            style={{ animation: `deal 700ms ${i * 140}ms cubic-bezier(.2,.8,.3,1) backwards` }}
          >
            <button
              type="button"
              onClick={() => setTurned(toggleOn(turned, i))}
              className="relative h-full w-full cursor-pointer rounded-2xl transition-transform duration-700 outline-none transform-3d focus-visible:ring-4"
              style={{ transform: turned.includes(i) ? "rotateY(180deg)" : undefined }}
            >
              <span
                className="absolute inset-0 flex items-center justify-center rounded-2xl backface-hidden"
                style={{ background: colors.spark }}
              >
                <svg
                  viewBox="0 0 100 100"
                  className="w-14"
                  fill={colors.accent}
                  aria-hidden
                  style={{ animation: `seal-beat ${1.5 + (i % 3) * 0.2}s ease-in-out infinite` }}
                >
                  <path d={HEART} />
                </svg>
                <span className="sr-only">Turn over card {i + 1}</span>
              </span>
              <span
                dir="auto"
                aria-hidden={!turned.includes(i)}
                className="font-hand absolute inset-0 flex rotate-y-180 items-center justify-center overflow-y-auto rounded-2xl bg-white p-3 text-2xl leading-tight font-semibold break-words text-[#3a1620] backface-hidden"
              >
                {note}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className={cn(HINT, "mt-4")}>Tap a card to turn it over</p>
    </>
  );
}

/**
 * What happens each time they go for "No": where the button runs to (x in steps that suit the
 * screen's width, y in px), how far the panda chases it, and what the panda thinks of it.
 */
const TRIES: { no: [number, number] | null; panda: number; mood: Mood; says: string }[] = [
  { no: [0, 0], panda: 0, mood: "giggle", says: "" },
  { no: [0.45, 88], panda: 0.7, mood: "wow", says: "Wait, what?" },
  { no: [-1.7, 92], panda: -0.8, mood: "sad", says: "Are you sure?" },
  { no: [0.35, 96], panda: 0.8, mood: "sad", says: "Really, really sure?" },
  { no: [-0.9, 100], panda: -0.4, mood: "cry", says: "Look what you did…" },
  { no: [-1.7, 88], panda: -0.8, mood: "cry", says: "Pleeease?" },
  { no: null, panda: 0, mood: "hiding", says: "No is gone. Only one answer left!" },
];
const STEP = "min(22cqw, 18rem)";

export function QuestionScene({ screen, colors, editing, onDone }: SceneProps) {
  const [tries, setTries] = useState(0);
  const [yes, setYes] = useState(false);
  useDone(onDone, yes, 2200);
  const ranAt = useRef(-Infinity);
  const now = TRIES[tries];
  const photo = screen.photos[0];
  const sayNo = () => setTries(Math.min(tries + 1, TRIES.length - 1));

  return (
    <>
      {yes && <Fireworks colors={[colors.spark, colors.accent]} hearts shots={7} />}
      <div className="relative">
        <div
          className="mx-auto flex w-fit items-end justify-center transition-transform duration-500 ease-out"
          style={{ transform: yes ? undefined : `translateX(calc(${now.panda} * ${STEP}))` }}
        >
          {photo && (
            <div className="-me-6 aspect-[4/5] w-[min(38cqi,23cqh,13rem)] -rotate-6">
              <Polaroid id={photo} alt="" />
            </div>
          )}
          {/* Keyed so it jumps every time something happens. */}
          <div
            key={yes ? "yes" : tries}
            className="relative"
            style={{
              animation: yes
                ? "hop 700ms ease-out 3"
                : tries
                  ? "shake 450ms ease-in-out"
                  : "rise-in 900ms cubic-bezier(.2,1.3,.4,1) backwards",
            }}
          >
            <Panda
              mood={yes ? "love" : now.mood}
              prop={!yes && now.mood === "hiding" ? undefined : "heart"}
              className={photo ? "w-[min(26cqi,17cqh,9rem)]" : "w-[min(42cqi,25cqh,14rem)]"}
            />
          </div>
        </div>

        {yes ? (
          <p dir="auto" role="status" className={cn(TITLE, "mt-5")}>
            <Words text={screen.lines[0]?.trim() || "I knew it."} from={300} step={150} />
          </p>
        ) : (
          <>
            <p role="status" className={cn(HAND, "mt-1 min-h-[1.4em]")}>
              {now.says}
            </p>
            <h2 dir="auto" className={cn(TITLE, editing && !screen.title && "opacity-60")}>
              <Words text={screen.title || "Your question goes here"} step={150} />
            </h2>
            <div
              className="mt-6 flex items-center justify-center gap-5 pb-32"
              style={{ animation: "teaser-in 700ms 900ms ease-out backwards" }}
            >
              <button
                type="button"
                onClick={() => setYes(true)}
                className="font-display h-16 cursor-pointer rounded-full px-10 text-2xl transition-transform duration-300 outline-none focus-visible:ring-4"
                style={{
                  background: colors.ink,
                  color: colors.bg,
                  transform: `scale(${1 + tries * 0.08})`,
                }}
              >
                Yes
              </button>
              {now.no && (
                <button
                  type="button"
                  // A mouse never catches it; a finger or keyboard makes it run on every press.
                  // Not onPointerEnter: a button that slides out from under a still mouse can miss
                  // the leave, and then never sees another enter. The pause lets each slide finish.
                  onPointerMove={(e) => {
                    if (e.pointerType !== "mouse" || e.timeStamp - ranAt.current < 350) return;
                    ranAt.current = e.timeStamp;
                    sayNo();
                  }}
                  onClick={sayNo}
                  className="relative z-10 h-14 cursor-pointer rounded-full border-2 border-current px-7 text-lg font-semibold transition-transform duration-300 outline-none focus-visible:ring-4"
                  style={{
                    background: colors.bg,
                    transform: `translate(calc(${now.no[0]} * ${STEP}), ${now.no[1]}px)`,
                  }}
                >
                  No
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
