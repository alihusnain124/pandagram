"use client";

import { useEffect, useRef, useState } from "react";
import { CakeSlice, Heart, Play, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RELATIONS } from "@/features/wishes/messages";
import {
  draftChanged,
  draftRestored,
  screenSelected,
  sentRemoved,
  sentRestored,
  wishesMade,
  type Draft,
} from "@/features/wishes/slice";
import { loadDraft, loadSent, saveDraft, saveSent } from "@/features/wishes/storage";
import { sceneColors, THEME } from "@/features/wishes/themes";
import {
  CODE,
  defaultOpensAt,
  encodeWish,
  finishedScreens,
  isLocalTime,
  LIMITS,
  parseNames,
  splitDuration,
  THEMES,
  wishYear,
  type Wish,
} from "@/features/wishes/wish";
import { BRAND } from "@/lib/brand";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { FIELD } from "./field";
import { MusicPicker } from "./MusicPicker";
import { Panda } from "./Panda";
import { Ambience, Backdrop, HEART } from "./scenes/shared";
import { ScreenEditor } from "./ScreenEditor";
import { ShareLinks } from "./ShareLinks";
import { Experience } from "./Experience";
import { StoryPlayer } from "./StoryPlayer";

const OCCASIONS = [
  { id: "newyear", label: "New Year", icon: Sparkles, title: "Make them a New Year surprise" },
  { id: "love", label: "Just because", icon: Heart, title: "Tell them you love them" },
  { id: "birthday", label: "Birthday", icon: CakeSlice, title: "Make their birthday" },
] as const;

/** The white sheets the form is written on. */
const SHEET =
  "relative rounded-[1.75rem] bg-white p-5 text-[#2b0b16] shadow-[0_14px_40px_rgb(43_11_22/0.14)] sm:p-7";
const SHEET_TITLE = "font-display text-2xl";
const SWITCH =
  "bg-input checked:bg-primary focus-visible:ring-ring/40 relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full transition-colors outline-none before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:before:translate-x-5 focus-visible:ring-3";

export function WishMaker() {
  const dispatch = useAppDispatch();
  const { draft, made, sent, selected, uploads } = useAppSelector((s) => s.wishes);
  const [playing, setPlaying] = useState<Wish | null>(null);
  const [tooLong, setTooLong] = useState(false);
  const now = useNow();
  const results = useRef<HTMLElement>(null);
  const restored = useRef(false);

  const change = (patch: Partial<Omit<Draft, "screens">>) => dispatch(draftChanged(patch));
  const names = parseNames(draft.to);
  const year = now === null ? null : wishYear(new Date(now));
  const theme = THEME[draft.theme];
  const colors = sceneColors(draft.theme, "card");
  const occasion = OCCASIONS.find((o) => o.id === draft.occasion) ?? OCCASIONS[0];
  const preview = { ...draft, to: names[0] ?? "", year };
  const finished = finishedScreens(draft.screens);
  const uploading = Object.values(uploads).some((u) => u.pending > 0);

  useEffect(() => {
    dispatch(sentRestored(loadSent()));
    const saved = loadDraft();
    if (saved) dispatch(draftRestored(saved));
    if (!saved?.code && saved?.code !== null)
      dispatch(draftChanged({ code: String(wishYear(new Date())) }));
    restored.current = true;
    // "Send one back" links here as /#to=Name.
    const to = new URLSearchParams(window.location.hash.slice(1)).get("to");
    if (to) {
      dispatch(draftChanged({ to: to.slice(0, LIMITS.name) }));
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [dispatch]);

  useEffect(() => {
    if (restored.current && sent.length) saveSent(sent);
  }, [sent]);

  // Compared with the first value so the untouched starting draft never replaces a saved one.
  const firstDraft = useRef(draft);
  useEffect(() => {
    if (draft !== firstDraft.current) saveDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (made.length) results.current?.focus();
  }, [made]);

  function finishedWish(date: Date): Omit<Wish, "to"> {
    return {
      occasion: draft.occasion,
      theme: draft.theme,
      year: wishYear(date),
      from: draft.from.trim(),
      opensAt: draft.opensAt && isLocalTime(draft.opensAt) ? draft.opensAt : null,
      code: draft.code && CODE.test(draft.code) ? draft.code : null,
      hint: draft.hint.trim(),
      songs: draft.songs,
      screens: finished,
    };
  }

  function makeWishes(event: React.FormEvent) {
    event.preventDefault();
    const date = new Date();
    const shared = finishedWish(date);
    const wishes = (names.length ? names : [""]).map((to) => ({
      to,
      code: encodeWish({ ...shared, to }),
      occasion: shared.occasion,
      madeAt: date.getTime(),
    }));
    const fits = wishes.every((w) => w.code.length <= LIMITS.link);
    setTooLong(!fits);
    if (fits) dispatch(wishesMade(wishes));
  }

  function forget(code: string) {
    // Save here too: the effect above skips empty lists so it can't wipe history on first render.
    saveSent(sent.filter((w) => w.code !== code));
    dispatch(sentRemoved(code));
  }

  return (
    <main
      className="relative flex-1 transition-colors duration-700"
      style={
        {
          background: theme.sky,
          color: theme.ink,
          "--primary": theme.ui,
          "--ring": theme.ui,
          "--secondary": `color-mix(in oklab, ${theme.ui} 13%, white)`,
          "--secondary-foreground": `color-mix(in oklab, ${theme.ui} 60%, black)`,
          "--muted": `color-mix(in oklab, ${theme.ui} 7%, white)`,
          "--muted-foreground": `color-mix(in oklab, ${theme.ui} 30%, #4a4048)`,
          "--border": `color-mix(in oklab, ${theme.ui} 20%, white)`,
          "--input": `color-mix(in oklab, ${theme.ui} 45%, #b0a4a9)`,
        } as React.CSSProperties
      }
    >
      <div className="fixed inset-0" aria-hidden>
        <Backdrop key={draft.theme} colors={colors} />
        <Ambience kind="hearts" colors={[colors.spark, colors.accent]} />
      </div>

      <div className="relative mx-auto grid max-w-[76rem] gap-x-12 px-4 pt-6 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
        <header className="flex items-center justify-between gap-4 lg:col-span-2">
          <p className="font-display flex items-center gap-2.5 text-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon-mark.svg" alt="" className="h-12 w-auto" /> {BRAND}
          </p>
          <Countdown now={now} />
        </header>

        <div className="min-w-0">
          <h1
            key={occasion.id}
            className="font-display mt-10 text-[clamp(2.6rem,7vw,4.25rem)] leading-[1.02] text-balance"
            style={{ animation: "word-in 500ms ease-out" }}
          >
            {occasion.title}
          </h1>
          <p className="mt-4 max-w-md text-lg">
            A secret code, your pictures, balloons to pop and a sky full of fireworks, all in one
            link.
          </p>

          <form onSubmit={makeWishes} className="mt-28 space-y-5">
            <section className={SHEET} aria-labelledby="who">
              {/* Sits on the edge of the sheet and cheers up once both names are in. */}
              <div className="pointer-events-none absolute right-6 bottom-full -mb-2 w-28 sm:right-10">
                <div
                  key={String(!!(names.length && draft.from))}
                  style={{ animation: "hop 700ms ease-out" }}
                >
                  <Panda
                    mood={names.length && draft.from ? "love" : "happy"}
                    prop="heart"
                    className="w-full"
                  />
                </div>
              </div>
              <h2 id="who" className={SHEET_TITLE}>
                Who&apos;s it for?
              </h2>
              <div className="mt-5 space-y-6">
                <fieldset>
                  <legend className="sr-only">Occasion</legend>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {OCCASIONS.map(({ id, label, icon: Icon }) => (
                      <label key={id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="occasion"
                          className="peer sr-only"
                          checked={draft.occasion === id}
                          onChange={() => change({ occasion: id })}
                        />
                        <span className="bg-muted peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-ring/40 flex h-full flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center font-semibold transition-colors peer-focus-visible:ring-3">
                          <Icon className="size-7" aria-hidden /> {label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="to" className="mb-2 block font-semibold">
                      Their name
                    </label>
                    <input
                      id="to"
                      dir="auto"
                      className={cn(FIELD, "h-12")}
                      value={draft.to}
                      maxLength={1200}
                      autoComplete="off"
                      placeholder="Ayesha"
                      aria-describedby="to-hint"
                      onChange={(e) => change({ to: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="from" className="mb-2 block font-semibold">
                      Your name
                    </label>
                    <input
                      id="from"
                      dir="auto"
                      className={cn(FIELD, "h-12")}
                      value={draft.from}
                      maxLength={LIMITS.name}
                      autoComplete="given-name"
                      placeholder="What they call you"
                      onChange={(e) => change({ from: e.target.value })}
                    />
                  </div>
                  <p id="to-hint" className="text-muted-foreground -mt-3 text-sm sm:col-span-2">
                    {names.length > 1
                      ? `${names.length} people, each with their own link`
                      : "Several people? Separate their names with commas and each gets a link."}
                  </p>
                </div>

                <Choice
                  legend="They're my"
                  name="relation"
                  options={RELATIONS}
                  value={draft.relation}
                  onChange={(relation) => change({ relation })}
                />
              </div>
            </section>

            <ScreenEditor className={SHEET} titleClassName={SHEET_TITLE} />

            <section className={SHEET} aria-labelledby="look">
              <h2 id="look" className={SHEET_TITLE}>
                Colours and music
              </h2>
              <div className="mt-5 space-y-7">
                <fieldset>
                  <legend className="sr-only">Colours</legend>
                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {THEMES.map((id) => (
                      <label key={id} className="cursor-pointer text-center text-sm">
                        <input
                          type="radio"
                          name="theme"
                          className="peer sr-only"
                          checked={draft.theme === id}
                          onChange={() => change({ theme: id })}
                        />
                        <span className="ring-offset-background peer-checked:ring-primary peer-focus-visible:ring-ring mb-1.5 block overflow-hidden rounded-2xl ring-offset-2 transition-transform peer-checked:-translate-y-1 peer-checked:ring-3 peer-focus-visible:ring-3">
                          <svg viewBox="0 0 60 60" className="w-full" aria-hidden>
                            <rect width="60" height="60" fill={THEME[id].sky} />
                            <path d="M0 40Q20 28 60 44V60H0Z" fill={THEME[id].deep.bg} />
                            <path d="M0 56Q30 40 60 52V60H0Z" fill={THEME[id].pop.bg} />
                            <path
                              d={HEART}
                              transform="translate(19 9) scale(.22)"
                              fill={THEME[id].spark}
                            />
                          </svg>
                        </span>
                        {THEME[id].label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <MusicPicker value={draft.songs} onChange={(songs) => change({ songs })} />
              </div>
            </section>

            <section className={SHEET} aria-labelledby="surprise">
              <h2 id="surprise" className={SHEET_TITLE}>
                Keep it a surprise
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                    <input
                      type="checkbox"
                      role="switch"
                      className={SWITCH}
                      checked={draft.code !== null}
                      onChange={(e) =>
                        change({ code: e.target.checked ? String(year ?? "") : null })
                      }
                    />
                    Lock it with a 4-digit code
                  </label>
                  {draft.code !== null && (
                    <>
                      <div className="mt-2 grid gap-3 sm:grid-cols-[8rem_1fr]">
                        <input
                          aria-label="4-digit code"
                          inputMode="numeric"
                          autoComplete="off"
                          required
                          pattern="[0-9]{4}"
                          title="Four digits"
                          maxLength={4}
                          className={cn(
                            FIELD,
                            "font-display h-12 text-center text-xl tracking-widest",
                          )}
                          value={draft.code}
                          onChange={(e) => change({ code: e.target.value.replace(/\D/g, "") })}
                        />
                        <input
                          dir="auto"
                          aria-label="Hint for the code"
                          className={cn(FIELD, "h-12")}
                          value={draft.hint}
                          maxLength={LIMITS.hint}
                          placeholder="Hint: the day we met, day and month"
                          onChange={(e) => change({ hint: e.target.value })}
                        />
                      </div>
                      <p className="text-muted-foreground mt-1.5 text-sm">
                        They see the hint, not the code. A date only they would know works well.
                      </p>
                    </>
                  )}
                </div>

                <div>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                    <input
                      type="checkbox"
                      role="switch"
                      className={SWITCH}
                      checked={draft.opensAt !== null}
                      onChange={(e) =>
                        change({
                          opensAt: e.target.checked
                            ? defaultOpensAt(draft.occasion, new Date())
                            : null,
                        })
                      }
                    />
                    Keep it sealed until a set time
                  </label>
                  {draft.opensAt !== null && (
                    <div className="mt-2">
                      <input
                        type="datetime-local"
                        aria-label="Opens at"
                        required
                        className={cn(FIELD, "h-12 sm:w-auto")}
                        value={draft.opensAt}
                        onChange={(e) => change({ opensAt: e.target.value })}
                      />
                      <p className="text-muted-foreground mt-1.5 text-sm">
                        Uses the clock where they are, so midnight means their midnight. It&apos;s a
                        surprise, not real security.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <div
              className="sticky bottom-3 z-10 rounded-[1.75rem] p-2.5 shadow-[0_10px_36px_rgb(43_11_22/0.35)]"
              style={{ background: theme.deep.bg, color: theme.deep.ink }}
            >
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="h-13 flex-1 rounded-2xl bg-white/15 text-base font-semibold hover:bg-white/25 hover:text-current"
                  disabled={!finished.length}
                  onClick={() => setPlaying({ ...finishedWish(new Date()), to: names[0] ?? "" })}
                >
                  <Play /> Play it
                </Button>
                <Button
                  type="submit"
                  className="h-13 flex-[1.6] rounded-2xl text-base font-semibold hover:brightness-95"
                  style={{ background: theme.pop.bg, color: theme.pop.ink }}
                  disabled={!finished.length || uploading}
                >
                  <Send />
                  {uploading
                    ? "Adding pictures…"
                    : names.length > 1
                      ? `Make ${names.length} links`
                      : "Make the link"}
                </Button>
              </div>
              <p role="alert" className="px-2 pt-2 pb-1 text-sm font-semibold empty:hidden">
                {tooLong &&
                  "There's too much text to fit in a link. Shorten a few screens and try again."}
                {!finished.length && "Every screen is blank. Fill in at least one."}
              </p>
            </div>
          </form>

          {made.length > 0 && (
            <section
              ref={results}
              tabIndex={-1}
              aria-labelledby="ready"
              className={cn(SHEET, "mt-28 scroll-mt-32 outline-none")}
            >
              <div className="pointer-events-none absolute right-6 bottom-full -mb-2 w-28 sm:right-10">
                <div style={{ animation: "hop 700ms ease-out 3" }}>
                  <Panda mood="love" prop="letter" className="w-full" />
                </div>
              </div>
              <h2 id="ready" className="font-display text-2xl">
                {made.length > 1 ? "Your wishes are ready" : "Your wish is ready"}
              </h2>
              <ul className="mt-3 space-y-5">
                {made.map((wish) => (
                  <li key={wish.code}>
                    {wish.to && (
                      <p dir="auto" className="mb-2 font-semibold break-words">
                        {wish.to}
                      </p>
                    )}
                    <ShareLinks wish={wish} />
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground mt-4 text-sm">
                Anyone with the link can see the wish. The words are stored in the link itself;
                pictures are stored on this site.
              </p>
            </section>
          )}

          {sent.length > 0 && (
            <section className={cn(SHEET, "mt-5")}>
              <h2 className="font-display text-2xl">Wishes you&apos;ve made</h2>
              <p className="text-muted-foreground mt-1 text-sm">Saved in this browser only.</p>
              <ul className="mt-3 divide-y">
                {sent.map((wish) => (
                  <li key={wish.code} className="flex items-center justify-between gap-3 py-1">
                    <a
                      href={`/w#${wish.code}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-2 hover:underline"
                    >
                      <span dir="auto" className="truncate font-semibold">
                        {wish.to || "No name"}
                      </span>
                      <span className="text-muted-foreground shrink-0 text-sm">
                        {OCCASIONS.find((o) => o.id === wish.occasion)?.label}
                      </span>
                    </a>
                    <Button
                      variant="ghost"
                      className="size-11"
                      aria-label={`Remove ${wish.to || "wish"} from this list`}
                      onClick={() => forget(wish.code)}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Phones use the full-screen "Play it" preview instead. */}
        <section aria-label="Preview" className="hidden pt-10 lg:block">
          <StoryPlayer
            editing
            wish={preview}
            index={Math.max(
              0,
              draft.screens.findIndex((s) => s.id === selected),
            )}
            onIndex={(i) => dispatch(screenSelected(draft.screens[i].id))}
            className="sticky top-8 h-[min(46rem,calc(100dvh-4rem))] w-full rounded-[2.6rem] shadow-[0_24px_60px_rgb(43_11_22/0.4)] ring-10 ring-white"
          />
        </section>
      </div>

      {playing && <PlayDialog wish={playing} onClose={() => setPlaying(null)} />}
    </main>
  );
}

function PlayDialog({ wish, onClose }: { wish: Wish; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label="Preview of your wish"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none"
    >
      <Experience
        wish={wish}
        onClose={close}
        ending={
          <button
            type="button"
            className="h-14 cursor-pointer rounded-full bg-white px-6 text-lg font-semibold text-[#3a1620] outline-none focus-visible:ring-4"
            onClick={close}
          >
            Back to editing
          </button>
        }
      />
    </dialog>
  );
}

function Countdown({ now }: { now: number | null }) {
  if (now === null) return null;
  const date = new Date(now);
  // Only worth showing in December.
  if (date.getMonth() !== 11) return null;
  const year = date.getFullYear() + 1;
  const { days, hours, minutes, seconds } = splitDuration(new Date(year, 0, 1).getTime() - now);
  return (
    <p className="text-end font-semibold tabular-nums">
      {days > 0 && `${days}d `}
      {hours}h {minutes}m {seconds}s{" "}
      <span className="block font-normal sm:inline">until {year}</span>
    </p>
  );
}

function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={value === o.id}
              onChange={() => onChange(o.id)}
            />
            <span className="bg-muted peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-ring/40 flex h-11 items-center rounded-full px-4 transition-colors peer-focus-visible:ring-3">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
