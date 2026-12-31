"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Delete, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { playSongs, SONG, type Player } from "@/features/wishes/music";
import { sceneColors, THEME } from "@/features/wishes/themes";
import { splitDuration, type SongId, type Wish } from "@/features/wishes/wish";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { Panda } from "./Panda";
import { ROUND, StoryPlayer } from "./StoryPlayer";
import { Ambience, Backdrop, HEART, HINT, TITLE, Words } from "./scenes/shared";

/** Everything the recipient goes through: the envelope, the four-digit code, then the story. */
export function Experience({
  wish,
  ending,
  onClose,
}: {
  wish: Wish;
  ending: React.ReactNode;
  /** Set when the maker is previewing. Skips the wait on a sealed wish. */
  onClose?: () => void;
}) {
  const [stage, setStage] = useState<"envelope" | "code" | "story">("envelope");
  const [index, setIndex] = useState(0);
  const [song, setSong] = useState<SongId | null>(null);
  const player = useRef<Player | null>(null);
  const now = useNow();
  const theme = THEME[wish.theme];
  const wait =
    wish.opensAt && now !== null && !onClose ? new Date(wish.opensAt).getTime() - now : 0;

  useEffect(() => () => player.current?.stop(), []);

  function toggleSound() {
    if (song) player.current?.stop();
    else if (wish.songs.length) player.current = playSongs(wish.songs, setSong);
  }

  const corner = (
    <div className="relative flex gap-2">
      {song && (
        <p
          key={song}
          role="status"
          className="font-hand pointer-events-none absolute top-full right-1 mt-1 text-xl font-semibold whitespace-nowrap opacity-0"
          style={{ animation: "song-in 4s ease-in-out" }}
        >
          ♪ {SONG[song].label}
        </p>
      )}
      {song && stage !== "envelope" && wish.songs.length > 1 && (
        <button
          type="button"
          onClick={() => player.current?.next()}
          aria-label="Next song"
          className={ROUND}
        >
          <SkipForward className="size-5" />
        </button>
      )}
      {stage !== "envelope" && wish.songs.length > 0 && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={song ? "Turn music off" : "Turn music on"}
          className={ROUND}
        >
          {song ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
        </button>
      )}
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Close preview" className={ROUND}>
          <X className="size-5" />
        </button>
      )}
    </div>
  );

  if (stage === "story") {
    return (
      <StoryPlayer
        keys
        wish={wish}
        index={index}
        onIndex={setIndex}
        className="h-dvh w-full"
        corner={corner}
        ending={ending}
      />
    );
  }

  const colors = sceneColors(wish.theme, stage === "code" ? "photos" : "card");
  return (
    <div
      className="@container-size relative h-dvh w-full overflow-hidden text-center"
      style={{ background: theme.sky, color: colors.ink }}
    >
      <div
        key={stage}
        className="absolute inset-0"
        style={{ background: colors.bg, animation: "scene-in 500ms ease-out" }}
      >
        <Backdrop colors={colors} flip={stage === "code"} />
        <Ambience kind="hearts" colors={[colors.spark, colors.accent]} />
        <div className="absolute inset-0 overflow-y-auto">
          <div className="flex min-h-full flex-col items-center justify-center px-5 py-12">
            {stage === "envelope" ? (
              <Envelope
                wish={wish}
                wait={wait}
                onTap={() => {
                  // Browsers only allow sound that starts from a tap.
                  if (!song) toggleSound();
                }}
                onOpened={() => setStage(wish.code ? "code" : "story")}
              />
            ) : (
              <CodeLock
                code={wish.code ?? ""}
                hint={wish.hint}
                onUnlock={() => setStage("story")}
              />
            )}
          </div>
        </div>
      </div>
      <div className="absolute top-3 right-4">{corner}</div>
    </div>
  );
}

function Envelope({
  wish,
  wait,
  onTap,
  onOpened,
}: {
  wish: Wish;
  wait: number;
  onTap: () => void;
  onOpened: () => void;
}) {
  const [opening, setOpening] = useState(false);
  const theme = THEME[wish.theme];
  const paper = theme.pop;
  const sealed = wait > 0;
  const { days, hours, minutes, seconds } = splitDuration(wait);

  function open() {
    if (opening) return;
    onTap();
    setOpening(true);
    setTimeout(onOpened, 1300);
  }

  return (
    <>
      <h1 dir="auto" className={cn(TITLE, "max-w-2xl")}>
        <Words
          step={150}
          text={`${wish.to ? `${wish.to}, ` : ""}${wish.from || "someone"} made you something`}
        />
      </h1>

      <button
        type="button"
        disabled={sealed || opening}
        onClick={open}
        aria-label={sealed ? "Sealed wish" : "Open your wish"}
        className="relative mt-[calc(min(84cqi,27rem)*0.24+1.5rem)] w-[min(84cqi,27rem)] rounded-2xl outline-none focus-visible:ring-4 enabled:cursor-pointer"
      >
        <span
          className="absolute inset-x-0 bottom-[82%] flex justify-center transition-transform duration-500"
          style={{ transform: opening ? "translateY(75%)" : undefined }}
        >
          <Panda mood={sealed ? "giggle" : "happy"} className="w-[34%]" />
        </span>
        <svg
          viewBox="0 0 400 260"
          className="relative w-full overflow-visible"
          style={{ animation: opening || sealed ? undefined : "bob 3.2s ease-in-out infinite" }}
          aria-hidden
        >
          <rect width="400" height="260" rx="16" fill={paper.spark} />
          <g
            className="transition-transform duration-700 ease-out"
            style={{
              transform: opening ? "translateY(-125px)" : undefined,
              transitionDelay: "450ms",
            }}
          >
            <rect x="28" y="20" width="344" height="215" rx="8" fill="#fff" />
            <path d={HEART} transform="translate(155 38) scale(.9)" fill={paper.spark} />
          </g>
          <path
            d="M0 8 200 150 400 8V244A16 16 0 0 1 384 260H16A16 16 0 0 1 0 244Z"
            fill={paper.bg}
          />
          <path
            d="M0 250 172 138Q200 122 228 138L400 250A16 16 0 0 1 384 260H16A16 16 0 0 1 0 250Z"
            fill={paper.ink}
            opacity="0.1"
          />
          <g
            className="transition-transform duration-500 ease-in"
            style={{
              transform: opening ? "scaleY(-0.75)" : undefined,
              transformOrigin: "200px 12px",
            }}
          >
            <path d="M2 10Q6 0 18 0H382Q394 0 398 10L222 150Q200 166 178 150Z" fill={paper.bg} />
            <path
              d="M2 10 178 150Q200 166 222 150L398 10"
              fill="none"
              stroke={paper.ink}
              strokeOpacity="0.22"
              strokeWidth="3"
            />
          </g>
          <g
            className="transition-all duration-300"
            style={{
              opacity: opening ? 0 : 1,
              transform: opening ? "scale(2)" : undefined,
              transformOrigin: "200px 150px",
            }}
          >
            <circle cx="200" cy="150" r="40" fill={paper.ink} />
            <path d={HEART} transform="translate(175 126) scale(.5)" fill={paper.bg} />
          </g>
        </svg>
      </button>

      <div className="mt-9 min-h-20">
        {sealed ? (
          <>
            <p className={HINT}>Sealed for now. It opens in</p>
            <p role="timer" className="font-display mt-1 text-4xl tabular-nums">
              {days > 0 && `${days}d `}
              {hours}h {minutes}m {seconds}s
            </p>
          </>
        ) : (
          !opening && <p className="text-lg font-semibold">Tap to open</p>
        )}
      </div>
    </>
  );
}

function CodeLock({ code, hint, onUnlock }: { code: string; hint: string; onUnlock: () => void }) {
  const [typed, setTyped] = useState("");
  const [misses, setMisses] = useState(0);
  const right = typed === code;

  const press = useCallback(
    (key: string) =>
      setTyped((t) => {
        if (key === "Backspace") return t.length < 4 ? t.slice(0, -1) : t;
        return t.length < 4 ? t + key : t;
      }),
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key) || e.key === "Backspace") press(e.key);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [press]);

  // Four digits decide by themselves: open, or shake and start again.
  useEffect(() => {
    if (typed.length < 4) return;
    const timer = setTimeout(
      () => {
        if (typed === code) return onUnlock();
        setMisses((m) => m + 1);
        setTyped("");
      },
      typed === code ? 800 : 550,
    );
    return () => clearTimeout(timer);
  }, [typed, code, onUnlock]);

  const wrong = typed.length === 4 && !right;
  return (
    <>
      <div
        key={wrong ? "wrong" : right ? "right" : "waiting"}
        style={{ animation: right ? "hop 600ms ease-out" : undefined }}
      >
        <Panda
          mood={right ? "love" : wrong ? "sad" : "hiding"}
          prop={right ? "heart" : undefined}
          className="mx-auto mb-4 w-[min(7rem,14cqh)]"
        />
      </div>
      <h1 className={TITLE}>Enter the secret code</h1>
      {hint && (
        <p dir="auto" className="mt-3 max-w-md text-lg break-words">
          Hint: {hint}
        </p>
      )}
      <div
        className="mt-7 flex gap-3"
        style={{ animation: wrong ? "shake 450ms ease-in-out" : undefined }}
        aria-label={`${typed.length} of 4 digits entered`}
        role="img"
      >
        {[0, 1, 2, 3].map((i) => (
          <svg
            key={i}
            viewBox="0 0 100 100"
            className="size-12"
            style={{
              animation: right ? `seal-beat 400ms ${i * 80}ms ease-in-out 2` : undefined,
            }}
          >
            <path
              d={HEART}
              fill={i < typed.length ? "currentColor" : "transparent"}
              stroke="currentColor"
              strokeWidth="6"
              className="transition-[fill] duration-200"
            />
          </svg>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-7 font-semibold">
        {right ? "That's it!" : misses > 0 && !typed ? "Not quite. Try again." : ""}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "Backspace"].map((key, i) =>
          key ? (
            <button
              key={key}
              type="button"
              aria-label={key === "Backspace" ? "Delete" : key}
              onClick={() => press(key)}
              className="font-display flex size-[min(4.5rem,9cqh)] min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-full bg-white/75 text-2xl text-[#3a1620] shadow-[0_3px_0_rgb(58_22_32/0.18)] transition-transform outline-none focus-visible:ring-4 active:scale-90"
            >
              {key === "Backspace" ? <Delete className="size-6" /> : key}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
    </>
  );
}
