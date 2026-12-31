"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleHelp,
  Copy,
  Eraser,
  ImageIcon,
  ImagePlus,
  LoaderPinwheel,
  Mail,
  PartyPopper,
  Plus,
  RefreshCw,
  ScrollText,
  Sparkles,
  Star,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { suggestions } from "@/features/wishes/messages";
import {
  screenAdded,
  screenChanged,
  screenMoved,
  screenRemoved,
  screenSelected,
  type DraftScreen,
} from "@/features/wishes/slice";
import { sceneColors } from "@/features/wishes/themes";
import { uploadPhotos } from "@/features/wishes/thunk";
import { LIMITS, photoUrl, type ScreenKind } from "@/features/wishes/wish";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { FIELD } from "./field";

interface KindInfo {
  label: string;
  icon: typeof Mail;
  help: string;
  /** Label and placeholder of the title field; left out when the screen has no title. */
  title?: [label: string, placeholder: string];
  /** For several short texts: what one of them is called. */
  many?: string;
  /** For a single text: its label. */
  one?: string;
}

const KIND: Record<ScreenKind, KindInfo> = {
  card: {
    label: "Greeting",
    icon: Mail,
    help: "Their name and your message under a firework.",
    one: "Your message",
  },
  photos: {
    label: "Pictures",
    icon: ImageIcon,
    help: "Polaroids scattered over the whole screen, in a new order each time. Tapping one makes it big.",
    title: ["Heading (optional)", "The best day of the year"],
  },
  text: {
    label: "Big words",
    icon: Type,
    help: "Texts that arrive one after another, word by word.",
    title: ["Heading (optional)", "This year had a lot in it"],
    many: "Text",
  },
  wheel: {
    label: "Spin the wheel",
    icon: LoaderPinwheel,
    help: "They spin a wheel and it stops on one of your texts.",
    title: ["Heading", "Spin for your year"],
    many: "Slice",
  },
  balloons: {
    label: "Balloons",
    icon: PartyPopper,
    help: "They pop each balloon to find a text inside.",
    title: ["Heading", "I wish you"],
    many: "Balloon",
  },
  stars: {
    label: "Stars",
    icon: Star,
    help: "Each star they light shows a text. Together they draw a heart.",
    title: ["Heading", "What I see in you"],
    many: "Star",
  },
  scratch: {
    label: "Scratch card",
    icon: Eraser,
    help: "They scratch the foil off to read your secret.",
    title: ["Heading", "I have a secret"],
    one: "The secret",
  },
  notes: {
    label: "Flip cards",
    icon: Copy,
    help: "Heart cards that turn over to show a text.",
    title: ["Heading", "Little things about you"],
    many: "Card",
  },
  letter: {
    label: "Letter",
    icon: ScrollText,
    help: "A letter that unfolds and writes itself.",
    title: ["Opening line (optional)", "Dear you,"],
    one: "Your letter",
  },
  question: {
    label: "Question",
    icon: CircleHelp,
    help: "Ask with a panda. No runs away and the panda gets upset.",
    title: ["Your question", "Will you spend next year with me too?"],
    one: "What they see after Yes",
  },
  finale: {
    label: "Finale",
    icon: Sparkles,
    help: "3, 2, 1, then the sky fills with fireworks.",
    title: ["Heading (optional)", "Happy New Year"],
    one: "Last words",
  },
};

export function ScreenEditor({
  className,
  titleClassName,
}: {
  className?: string;
  titleClassName?: string;
}) {
  const [adding, setAdding] = useState(false);
  const dispatch = useAppDispatch();
  const { draft, selected } = useAppSelector((s) => s.wishes);
  const { screens } = draft;
  const at = Math.max(
    0,
    screens.findIndex((s) => s.id === selected),
  );
  const screen = screens[at];

  return (
    <section aria-labelledby="screens" className={className}>
      <h2 id="screens" className={titleClassName}>
        Screens
      </h2>
      <p className="text-muted-foreground mt-1 mb-5 text-sm">
        They see these one at a time, in this order. Screens you leave blank are skipped.
      </p>

      {/* Little versions of the real screens, in their own colours. */}
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-x-2.5 gap-y-4">
        {screens.map((s, i) => {
          const { icon: Icon, label } = KIND[s.kind];
          const { bg, ink, spark } = sceneColors(draft.theme, s.kind);
          const on = i === at;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${i + 1} ${label}`}
                onClick={() => dispatch(screenSelected(s.id))}
                className="group w-full cursor-pointer text-center outline-none"
              >
                <span
                  className={cn(
                    "group-focus-visible:ring-ring relative flex h-24 items-center justify-center overflow-hidden rounded-2xl ring-offset-2 transition-transform duration-300 group-hover:-translate-y-1 group-focus-visible:ring-3",
                    on && "ring-primary -translate-y-1 ring-3",
                  )}
                  style={{ background: bg, color: ink }}
                >
                  <svg
                    viewBox="0 0 80 30"
                    preserveAspectRatio="none"
                    className="absolute inset-x-0 bottom-0 h-7 w-full"
                    aria-hidden
                  >
                    <path d="M0 18Q30 0 80 16V30H0Z" fill={spark} opacity="0.35" />
                  </svg>
                  <Icon className="relative size-7" aria-hidden />
                  <span className="absolute top-1.5 left-2.5 text-sm font-bold tabular-nums">
                    {i + 1}
                  </span>
                </span>
                <span className={cn("mt-2 block text-sm leading-tight", on && "font-bold")}>
                  {label}
                </span>
              </button>
            </li>
          );
        })}
        {screens.length < LIMITS.screens && (
          <li>
            <button
              type="button"
              aria-expanded={adding}
              onClick={() => setAdding(!adding)}
              className="group w-full cursor-pointer text-center outline-none"
            >
              <span className="border-input text-primary group-hover:bg-muted group-focus-visible:ring-ring flex h-24 items-center justify-center rounded-2xl border-2 border-dashed transition-colors group-focus-visible:ring-3">
                <Plus
                  className={cn("size-7 transition-transform", adding && "rotate-45")}
                  aria-hidden
                />
              </span>
              <span className="mt-2 block text-sm leading-tight">Add a screen</span>
            </button>
          </li>
        )}
      </ol>

      {adding && screens.length < LIMITS.screens && (
        <ul className="mt-5 grid gap-x-3 sm:grid-cols-2" style={{ animation: "scene-in 300ms" }}>
          {(Object.keys(KIND) as ScreenKind[]).map((kind) => {
            const { icon: Icon, label, help } = KIND[kind];
            const { bg, ink } = sceneColors(draft.theme, kind);
            return (
              <li key={kind}>
                <button
                  type="button"
                  aria-label={`Add screen: ${label}`}
                  onClick={() => {
                    dispatch(screenAdded(kind));
                    setAdding(false);
                  }}
                  className="hover:bg-muted focus-visible:ring-ring/40 flex h-full w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-start outline-none focus-visible:ring-3"
                >
                  <span
                    className="flex size-13 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: bg, color: ink }}
                  >
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{label}</span>
                    <span className="text-muted-foreground block text-sm leading-snug">{help}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="bg-muted mt-5 rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold">{KIND[screen.kind].label}</h3>
            <p className="text-muted-foreground text-sm">{KIND[screen.kind].help}</p>
          </div>
          <div className="flex shrink-0">
            <Button
              type="button"
              variant="ghost"
              className="size-11"
              aria-label="Move screen earlier"
              disabled={at === 0}
              onClick={() => dispatch(screenMoved({ id: screen.id, by: -1 }))}
            >
              <ArrowLeft />
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="size-11"
              aria-label="Move screen later"
              disabled={at === screens.length - 1}
              onClick={() => dispatch(screenMoved({ id: screen.id, by: 1 }))}
            >
              <ArrowRight />
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="size-11"
              aria-label="Delete screen"
              disabled={screens.length === 1}
              onClick={() => dispatch(screenRemoved(screen.id))}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
        <Fields key={screen.id} screen={screen} />
      </div>
    </section>
  );
}

function Fields({ screen }: { screen: DraftScreen }) {
  const dispatch = useAppDispatch();
  const { occasion, relation } = useAppSelector((s) => s.wishes.draft);
  const change = (patch: Partial<DraftScreen>) => dispatch(screenChanged({ id: screen.id, patch }));
  const { title, many, one } = KIND[screen.kind];
  const long = screen.kind === "card" || screen.kind === "letter";
  const options = suggestions(occasion, relation);
  const next = options[(options.indexOf(screen.lines[0]) + 1) % options.length];

  return (
    <div className="space-y-4">
      {screen.kind === "photos" && <Photos screen={screen} max={LIMITS.photos} />}
      {screen.kind === "question" && <Photos screen={screen} max={1} />}
      {title && (
        <div>
          <label htmlFor="screen-title" className="mb-1.5 block text-sm font-semibold">
            {title[0]}
          </label>
          <input
            id="screen-title"
            dir="auto"
            className={cn(FIELD, "h-12")}
            value={screen.title}
            maxLength={LIMITS.title}
            placeholder={title[1]}
            onChange={(e) => change({ title: e.target.value })}
          />
        </div>
      )}
      {many && <Lines screen={screen} noun={many} />}
      {one && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="message" className="text-sm font-semibold">
              {one}
            </label>
            {long && (
              <Button
                type="button"
                variant="ghost"
                className="text-primary h-11 px-3"
                onClick={() => change({ lines: [next] })}
              >
                <RefreshCw /> Try another
              </Button>
            )}
          </div>
          <textarea
            id="message"
            dir="auto"
            rows={long ? 5 : 2}
            className={cn(FIELD, "block py-3 leading-relaxed")}
            value={screen.lines[0] ?? ""}
            maxLength={long ? LIMITS.message : LIMITS.line}
            onChange={(e) => change({ lines: [e.target.value] })}
          />
          {screen.kind === "question" && (
            <p className="text-muted-foreground mt-1.5 text-sm">
              Just for fun: their answer isn&apos;t sent to you.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Lines({ screen, noun }: { screen: DraftScreen; noun: string }) {
  const dispatch = useAppDispatch();
  const setLines = (lines: string[]) =>
    dispatch(screenChanged({ id: screen.id, patch: { lines } }));
  return (
    <div className="space-y-2">
      {screen.lines.map((line, i) => (
        <div key={i} className="flex gap-2">
          <textarea
            dir="auto"
            rows={1}
            aria-label={`${noun} ${i + 1}`}
            className={cn(FIELD, "field-sizing-content min-h-12 resize-none py-2.5")}
            value={line}
            maxLength={LIMITS.line}
            placeholder={`${noun} ${i + 1}`}
            onChange={(e) => setLines(screen.lines.map((l, j) => (j === i ? e.target.value : l)))}
          />
          <Button
            type="button"
            variant="ghost"
            className="size-12"
            aria-label={`Remove ${noun.toLowerCase()} ${i + 1}`}
            onClick={() => setLines(screen.lines.filter((_, j) => j !== i))}
          >
            <X />
          </Button>
        </div>
      ))}
      {screen.lines.length < LIMITS.lines && (
        <Button
          type="button"
          variant="outline"
          className="h-11 px-4"
          onClick={() => setLines([...screen.lines, ""])}
        >
          <Plus /> Add {noun.toLowerCase()}
        </Button>
      )}
    </div>
  );
}

function Photos({ screen, max }: { screen: DraftScreen; max: number }) {
  const dispatch = useAppDispatch();
  const upload = useAppSelector((s) => s.wishes.uploads[screen.id]);
  const pending = upload?.pending ?? 0;
  const room = max - screen.photos.length - pending;
  const captioned = screen.kind === "photos";
  const change = (patch: Partial<DraftScreen>) => dispatch(screenChanged({ id: screen.id, patch }));

  return (
    <div>
      <ul className={cn("empty:hidden", captioned ? "space-y-3" : "flex flex-wrap gap-3")}>
        {screen.photos.map((id, i) => (
          <li key={id} className="flex items-center gap-5">
            <span className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl(id)}
                alt={`Picture ${i + 1}`}
                className="size-24 rounded-xl object-cover"
              />
              <Button
                type="button"
                variant="secondary"
                className="absolute -top-2 -right-2 size-9 rounded-full shadow"
                aria-label={`Remove picture ${i + 1}`}
                onClick={() =>
                  change({
                    photos: screen.photos.filter((p) => p !== id),
                    // Its caption goes with it.
                    ...(captioned && { lines: screen.lines.filter((_, j) => j !== i) }),
                  })
                }
              >
                <X />
              </Button>
            </span>
            {captioned && (
              <input
                dir="auto"
                aria-label={`Text under picture ${i + 1}`}
                className={cn(FIELD, "h-12 min-w-0 flex-1")}
                value={screen.lines[i] ?? ""}
                maxLength={LIMITS.caption}
                placeholder="Text under it (optional)"
                onChange={(e) =>
                  change({
                    lines: screen.photos.map((_, j) =>
                      j === i ? e.target.value : (screen.lines[j] ?? ""),
                    ),
                  })
                }
              />
            )}
          </li>
        ))}
        {Array.from({ length: pending }, (_, i) => (
          <li key={i} className="bg-secondary size-24 animate-pulse rounded-xl" aria-hidden />
        ))}
      </ul>
      {room > 0 && (
        <label
          className={cn(
            buttonVariants({ variant: "outline" }),
            "has-focus-visible:ring-ring/40 mt-3 h-12 cursor-pointer px-4 has-focus-visible:ring-3",
          )}
        >
          <ImagePlus /> {max > 1 ? "Add pictures" : "Add a picture of you two (optional)"}
          <input
            type="file"
            accept="image/*"
            multiple={max > 1}
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])].slice(0, room);
              e.target.value = ""; // Lets the same file be picked again.
              if (files.length) dispatch(uploadPhotos({ screenId: screen.id, files }));
            }}
          />
        </label>
      )}
      <p role="status" className="mt-2 text-sm empty:hidden">
        {pending > 0 && "Adding your pictures…"}
        {!pending && upload?.error && <span className="text-destructive">{upload.error}</span>}
      </p>
    </div>
  );
}
