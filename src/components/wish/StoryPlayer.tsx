"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { sceneColors, type Colors } from "@/features/wishes/themes";
import { photoUrl, type ScreenKind, type Wish } from "@/features/wishes/wish";
import { cn } from "@/lib/utils";
import { Panda, type Mood, type Prop } from "./Panda";
import { SceneView } from "./scenes";
import { Backdrop, HEART } from "./scenes/shared";

export type PlayableWish = Omit<Wish, "year" | "opensAt" | "code" | "hint" | "songs"> & {
  year: number | null;
};

interface Props {
  wish: PlayableWish;
  index: number;
  onIndex: (index: number) => void;
  editing?: boolean;
  /** Listen for arrow keys on the whole page. */
  keys?: boolean;
  /** Shown at the top right. */
  corner?: React.ReactNode;
  /** Shown when the last scene is finished. */
  ending?: React.ReactNode;
  className?: string;
}

/** What the heart button promises, by the kind of scene that comes next. */
const TEASERS: Record<ScreenKind, string> = {
  card: "This is for you",
  text: "I want to tell you something",
  photos: "Remember these?",
  notes: "Pick a card",
  question: "Can I ask you something?",
  balloons: "Something is floating up",
  stars: "Now look up",
  scratch: "I have a secret",
  letter: "I wrote you a letter",
  finale: "Are you ready?",
  wheel: "Feeling lucky?",
};

/** The panda that keeps them company in the corner, before the scene is finished.
 * The question has its own, in the middle of the scene. */
const PANDAS: Partial<Record<ScreenKind, { mood: Mood; prop?: Prop }>> = {
  card: { mood: "giggle", prop: "heart" },
  text: { mood: "happy" },
  photos: { mood: "wow", prop: "camera" },
  notes: { mood: "happy", prop: "heart" },
  balloons: { mood: "wow", prop: "balloon" },
  stars: { mood: "wow", prop: "star" },
  scratch: { mood: "hiding" },
  letter: { mood: "giggle", prop: "letter" },
  finale: { mood: "wow", prop: "hat" },
  wheel: { mood: "giggle", prop: "star" },
};

/** The small round buttons in the corners. */
export const ROUND =
  "flex size-11 cursor-pointer items-center justify-center rounded-full bg-current/10 outline-none transition-transform hover:bg-current/20 focus-visible:ring-4 active:scale-90";

/** How long the heart takes to fill the screen. */
const FILL = 750;
/** Nobody gets stuck: the next heart appears by itself after this long. */
const PATIENCE = 15_000;

/**
 * Plays a wish scene by scene. Each scene says when it is finished; then a heart appears that
 * grows into the next one. Swipes and arrow keys work at any time.
 */
export function StoryPlayer({
  wish,
  index,
  onIndex,
  editing,
  keys,
  corner,
  ending,
  className,
}: Props) {
  const last = wish.screens.length - 1;
  const screen = wish.screens[index];
  const colors = sceneColors(wish.theme, screen.kind);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [finished, setFinished] = useState(-1);

  const go = useCallback(
    (to: number) => {
      if (to >= 0 && to <= last) setTarget((busy) => busy ?? to);
    },
    [last],
  );
  // A scene that was finished once stays finished when they come back to it.
  const done = useCallback(() => setFinished((f) => Math.max(f, index)), [index]);

  useEffect(() => {
    if (target === null) return;
    const timer = setTimeout(() => {
      setTarget(null);
      onIndex(target);
    }, FILL);
    return () => clearTimeout(timer);
  }, [target, onIndex]);

  useEffect(() => {
    const timer = setTimeout(done, PATIENCE);
    return () => clearTimeout(timer);
  }, [done]);

  useEffect(() => {
    if (!keys) return;
    const press = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [keys, index, go]);

  // Fetch the next screen's photos early so they are there when it opens.
  const upcoming = wish.screens[index + 1]?.photos.join(",");
  useEffect(() => {
    if (upcoming) for (const id of upcoming.split(",")) new Image().src = photoUrl(id);
  }, [upcoming]);

  const next = wish.screens[index + 1];
  const panda = PANDAS[screen.kind];
  const ready = editing || finished >= index;

  return (
    <article
      className={cn("@container-size relative overflow-hidden text-center", className)}
      style={{ background: colors.bg, color: colors.ink }}
      onTouchStart={(e) => {
        swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (!swipe.current) return;
        const x = e.changedTouches[0].clientX - swipe.current.x;
        const y = e.changedTouches[0].clientY - swipe.current.y;
        swipe.current = null;
        if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) go(index + (x < 0 ? 1 : -1));
      }}
    >
      {/* Keyed so each scene starts fresh and plays its entrance. */}
      <div
        key={`${index}-${screen.kind}`}
        role="group"
        aria-label={`Screen ${index + 1} of ${last + 1}`}
        className="absolute inset-0"
        style={{ animation: "scene-in 400ms ease-out" }}
      >
        <Backdrop colors={colors} flip={index % 2 === 1} />
        <SceneView {...wish} screen={screen} colors={colors} editing={editing} onDone={done} />
      </div>

      {panda && target === null && (
        <div
          key={`panda-${index}`}
          className={cn(
            "pointer-events-none absolute bottom-2 w-[min(23cqw,16cqh,8.5rem)]",
            index % 2 ? "right-[3cqw]" : "left-[3cqw]",
          )}
          style={{ animation: "rise-in 900ms 500ms cubic-bezier(.2,1.3,.4,1) backwards" }}
        >
          <div key={String(finished >= index)} style={{ animation: "hop 700ms 100ms ease-out 2" }}>
            <Panda {...panda} mood={finished >= index ? "love" : panda.mood} className="w-full" />
          </div>
        </div>
      )}

      {ready && target === null && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-[max(1.25rem,4cqh)]">
          <div
            key={index}
            className="pointer-events-auto"
            style={{ animation: "teaser-in 700ms ease-out" }}
          >
            {next ? (
              <HeartButton
                label={TEASERS[next.kind]}
                colors={colors}
                fill={sceneColors(wish.theme, next.kind)}
                onClick={() => go(index + 1)}
              />
            ) : (
              ending
            )}
          </div>
        </div>
      )}

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-3 *:pointer-events-auto">
        {index > 0 ? (
          <button
            type="button"
            aria-label="Go back"
            onClick={() => go(index - 1)}
            className={ROUND}
          >
            <ArrowLeft className="size-5" />
          </button>
        ) : (
          <span />
        )}
        {corner}
      </header>

      {target !== null && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden
          // Big enough that the heart's own shape covers the farthest corner.
          className="pointer-events-none absolute left-1/2 -ml-[max(210cqw,210cqh)] size-[max(420cqw,420cqh)] max-w-none origin-[50%_45%]"
          style={{
            // Centred on the heart button going forward, on the middle of the screen going back.
            top: `calc(${target > index ? 86 : 50}cqh - max(420cqw, 420cqh) * 0.45)`,
            fill: sceneColors(wish.theme, wish.screens[target].kind).bg,
            animation: `heart-fill ${FILL}ms cubic-bezier(.7,0,.6,1)`,
          }}
        >
          <path d={HEART} />
        </svg>
      )}
    </article>
  );
}

function HeartButton({
  label,
  colors,
  fill,
  onClick,
}: {
  label: string;
  colors: Colors;
  fill: Colors;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex cursor-pointer flex-col items-center rounded-3xl px-5 pb-1 outline-none focus-visible:ring-4"
    >
      <span className="font-hand text-[1.7rem] leading-tight font-semibold">{label}</span>
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        className="mt-1 size-20 transition-transform duration-300 group-hover:scale-110"
      >
        <g
          style={{
            animation: "seal-beat 1.2s ease-in-out infinite",
            transformOrigin: "50px 50px",
          }}
        >
          {/* Shows the colour of the scene it is about to become. */}
          <path d={HEART} fill={fill.bg} stroke={colors.ink} strokeWidth="5" />
          <path
            d="M38 46 50 58 62 46"
            fill="none"
            stroke={fill.ink}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </button>
  );
}
