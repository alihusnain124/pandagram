"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { LIMITS, photoUrl } from "@/features/wishes/wish";
import { cn } from "@/lib/utils";
import { HAND, HINT, useDone, Words, type SceneProps } from "./shared";

type Spot = [x: number, y: number];

/**
 * Where pictures can land, by how many there are. 0 and 1 are the edges of the free space, so a
 * picture never leaves the screen. Chance then mirrors, nudges, tilts and shuffles them.
 */
const TALL: Spot[][] = [
  [[0.5, 0.5]],
  [
    [0, 0.05],
    [1, 0.95],
  ],
  [
    [0, 0],
    [1, 0.5],
    [0, 1],
  ],
  [
    [0, 0],
    [1, 0.04],
    [0, 0.96],
    [1, 1],
  ],
];
const WIDE: Spot[][] = [
  [[0.5, 0.5]],
  [
    [0.2, 0.15],
    [0.8, 0.85],
  ],
  [
    [0.08, 0.1],
    [0.5, 0.9],
    [0.92, 0.2],
  ],
  [
    [0.02, 0.1],
    [0.34, 0.9],
    [0.66, 0.05],
    [0.98, 0.85],
  ],
];
const TALL_SIZE = ["min(82cqw,70cqh)", "min(56cqw,42cqh)", "min(48cqw,32cqh)", "min(47cqw,32cqh)"];
const WIDE_SIZE = ["min(82cqw,70cqh)", "min(40cqw,48cqh)", "min(30cqw,46cqh)", "min(23cqw,46cqh)"];

const roll = () => ({
  flipX: Math.random() < 0.5,
  flipY: Math.random() < 0.5,
  pictures: Array.from({ length: LIMITS.photos }, () => ({
    order: Math.random(),
    x: Math.random() - 0.5,
    y: Math.random() - 0.5,
    tilt: Math.random() - 0.5,
  })),
});

/** Polaroids scattered over the whole screen, differently every time. Tapping one enlarges it. */
export function PhotosScene({ screen, editing, onDone }: SceneProps) {
  const { photos, lines, title } = screen;
  const count = photos.length;
  const [luck] = useState(roll);
  const [open, setOpen] = useState<string | null>(null);
  useDone(onDone, true, 2500 + count * 500);

  const order = photos
    .map((_, i) => i)
    .sort((a, b) => luck.pictures[a].order - luck.pictures[b].order);
  const place = (spots: Spot[], i: number) => {
    const [x, y] = spots[order.indexOf(i)];
    const { x: dx, y: dy } = luck.pictures[i];
    const within = (n: number) => Math.min(1, Math.max(0, n));
    return {
      x: within((luck.flipX ? 1 - x : x) + dx * 0.14),
      y: within((luck.flipY ? 1 - y : y) + dy * 0.14),
    };
  };

  return (
    // As tall as the scene's free space: see the paddings in SceneView.
    <div className="flex h-[calc(100cqh-12.6rem-max(1.25rem,4cqh))] min-h-72 flex-col">
      {title && (
        <h2 dir="auto" className={cn(HAND, "mb-3")}>
          <Words text={title} />
        </h2>
      )}
      <div className="@container-size relative min-h-0 flex-1">
        {!count && editing && (
          <div className="absolute inset-[8%] flex -rotate-3 flex-col items-center justify-center gap-2 border-2 border-dashed border-current">
            <ImageIcon className="size-9" /> Your pictures go here
          </div>
        )}
        {photos.map((id, i) => {
          const tall = place(TALL[count - 1], i);
          const wide = place(WIDE[count - 1], i);
          const big = open === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={big}
              onClick={() => setOpen(big ? null : id)}
              className={cn(
                "absolute top-[calc((100%-var(--w)*4/3)*var(--y))] left-[calc((100%-var(--w))*var(--x))] aspect-3/4 w-(--w) cursor-pointer rounded-sm transition-all duration-500 outline-none focus-visible:ring-4",
                big
                  ? "z-10 [--w:min(94cqw,73cqh)] [--x:0.5] [--y:0.5]"
                  : "[--w:var(--tall-w)] [--x:var(--tall-x)] [--y:var(--tall-y)] [@container(min-aspect-ratio:1/1)]:[--w:var(--wide-w)] [@container(min-aspect-ratio:1/1)]:[--x:var(--wide-x)] [@container(min-aspect-ratio:1/1)]:[--y:var(--wide-y)]",
              )}
              style={
                {
                  "--tall-w": TALL_SIZE[count - 1],
                  "--tall-x": tall.x,
                  "--tall-y": tall.y,
                  "--wide-w": WIDE_SIZE[count - 1],
                  "--wide-x": wide.x,
                  "--wide-y": wide.y,
                  rotate: big ? "0deg" : `${(luck.pictures[i].tilt * 16).toFixed(1)}deg`,
                  animation: `deal 800ms ${order.indexOf(i) * 350}ms cubic-bezier(.2,.8,.3,1) backwards`,
                } as React.CSSProperties
              }
            >
              <Polaroid id={id} alt={`Picture ${i + 1}`} caption={lines[i]} />
            </button>
          );
        })}
      </div>
      {count > 1 && <p className={cn(HINT, "mt-3")}>Tap a picture to see it bigger</p>}
    </div>
  );
}

export function Polaroid({ id, alt, caption }: { id: string; alt: string; caption?: string }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className="flex h-full w-full flex-col bg-white p-2.5 text-[#4a0a1c] shadow-[0_18px_44px_rgb(43_11_22/0.35)]">
      {missing ? (
        <span className="flex min-h-0 flex-1 items-center justify-center">
          This picture couldn&apos;t load
        </span>
      ) : (
        // Already resized in the browser before upload, so next/image has nothing to add.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl(id)}
          alt={alt}
          draggable={false}
          className="min-h-0 w-full flex-1 object-cover"
          onError={() => setMissing(true)}
        />
      )}
      <span
        dir="auto"
        className="font-hand flex min-h-9 shrink-0 items-center justify-center pt-1.5 text-center text-[clamp(1.05rem,2cqw,1.5rem)] leading-tight font-semibold [overflow-wrap:anywhere]"
      >
        {caption}
      </span>
    </span>
  );
}
