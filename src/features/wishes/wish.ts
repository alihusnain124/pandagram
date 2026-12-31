// The wish model and its link format. A wish has no database row: it lives entirely in the
// URL fragment (/w#...), which browsers never send to the server.

export const OCCASIONS = ["newyear", "love", "birthday"] as const;
export const THEMES = ["garnet", "rose", "midnight", "sunrise", "frost"] as const;

// Also stored by position.
export const SONGS = ["auld", "canon", "birthday", "starlight", "elise", "ode"] as const;
export type SongId = (typeof SONGS)[number];

/** What plays unless the maker picks something else. */
export const OCCASION_SONGS: Record<(typeof OCCASIONS)[number], SongId[]> = {
  newyear: ["auld", "canon"],
  love: ["canon", "starlight"],
  birthday: ["birthday", "ode"],
};

export type Occasion = (typeof OCCASIONS)[number];
export type ThemeId = (typeof THEMES)[number];

// Links store kinds by position: only add to the end.
export const SCREEN_KINDS = [
  "card",
  "text",
  "photos",
  "notes",
  "question",
  "balloons",
  "stars",
  "scratch",
  "letter",
  "finale",
  "wheel",
] as const;
export type ScreenKind = (typeof SCREEN_KINDS)[number];

/**
 * One screen of the wish. Every kind shares this shape:
 * - card, letter, scratch, finale: lines[0] is the message
 * - text, notes, balloons, stars, wheel: several short texts
 * - photos: up to four photos; lines[i] is written under photos[i] and may be blank
 * - question: the title is the question, lines[0] is shown after "Yes"
 */
export interface Screen {
  kind: ScreenKind;
  title: string;
  lines: string[];
  /** Photo ids, served from /api/photos/<id>. */
  photos: string[];
}

export interface Wish {
  occasion: Occasion;
  theme: ThemeId;
  year: number;
  to: string;
  from: string;
  /** Local wall-clock time, "YYYY-MM-DDTHH:mm", read in the recipient's time zone. */
  opensAt: string | null;
  /** Four digits asked for before the wish opens. Playful, not secure: it is part of the link. */
  code: string | null;
  hint: string;
  /** Played one after another. Empty means no music. */
  songs: SongId[];
  screens: Screen[];
}

export const LIMITS = {
  name: 40,
  recipients: 30,
  screens: 12,
  title: 100,
  hint: 60,
  message: 600,
  line: 200,
  /** Under a picture. */
  caption: 60,
  lines: 6,
  photos: 4,
  /** Longer links stop being tappable in some chat apps. */
  link: 6000,
} as const;

export const CODE = /^\d{4}$/;
export const PHOTO_ID = /^[a-f0-9]{24}$/;

const VERSION = "2";
// Chat apps can drop trailing punctuation from links, and base64url may end in "-" or "_".
// Ending on a letter avoids that, and lets us detect links that were cut short.
const END = "z";
const LOCAL_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function encodeWish(w: Wish): string {
  const json = JSON.stringify([
    OCCASIONS.indexOf(w.occasion),
    THEMES.indexOf(w.theme),
    w.year,
    w.to,
    w.from,
    w.opensAt ?? 0,
    w.screens.map((s) => [SCREEN_KINDS.indexOf(s.kind), s.title, s.lines, s.photos]),
    w.code ?? 0,
    w.hint,
    w.songs.map((s) => SONGS.indexOf(s)),
  ]);
  const binary = Array.from(new TextEncoder().encode(json), (b) => String.fromCharCode(b)).join("");
  const b64 = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return VERSION + b64 + END;
}

/** Returns null for anything that isn't a complete, valid wish. Links are untrusted input. */
export function decodeWish(hash: string): Wish | null {
  const raw = hash.replace(/^#/, "");
  const version = raw[0];
  if ((version !== "1" && version !== VERSION) || !raw.endsWith(END)) return null;
  try {
    const binary = atob(raw.slice(1, -1).replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    let data: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!Array.isArray(data)) return null;
    if (version === "1") {
      // The first format was a single card plus optional notes.
      const [o, t, y, to, from, message, notes, at] = data;
      const screens: unknown[] = [[0, "", [message], []]];
      if (Array.isArray(notes) && notes.length) screens.push([3, "", notes, []]);
      data = [o, t, y, to, from, at, screens];
    }
    const [o, t, year, to, from, opensAt, list, code, hint, songs] = data as unknown[];
    const occasion = OCCASIONS[o as number];
    const theme = THEMES[t as number];
    if (!occasion || !theme || !Number.isInteger(year) || !Array.isArray(list)) return null;
    if (typeof to !== "string" || typeof from !== "string") return null;
    const screens = list.slice(0, LIMITS.screens).map(unpackScreen);
    if (!screens.length || !screens.every((s) => s !== null)) return null;
    return {
      occasion,
      theme,
      year: year as number,
      to: to.slice(0, LIMITS.name),
      from: from.slice(0, LIMITS.name),
      opensAt: typeof opensAt === "string" && isLocalTime(opensAt) ? opensAt : null,
      code: typeof code === "string" && CODE.test(code) ? code : null,
      hint: typeof hint === "string" ? hint.slice(0, LIMITS.hint) : "",
      // Links from before there was a choice keep the tune they had.
      songs: Array.isArray(songs)
        ? SONGS.filter((_, i) => songs.includes(i)).sort(
            (a, b) => songs.indexOf(SONGS.indexOf(a)) - songs.indexOf(SONGS.indexOf(b)),
          )
        : [occasion === "newyear" ? "auld" : "starlight"],
      screens,
    };
  } catch {
    return null;
  }
}

function unpackScreen(value: unknown): Screen | null {
  if (!Array.isArray(value)) return null;
  const [k, title, lines, photos] = value as unknown[];
  const kind = SCREEN_KINDS[k as number];
  const strings = (v: unknown): v is string[] =>
    Array.isArray(v) && v.every((x) => typeof x === "string");
  if (!kind || typeof title !== "string" || !strings(lines) || !strings(photos)) return null;
  const longest =
    kind === "card" || kind === "letter"
      ? LIMITS.message
      : kind === "photos"
        ? LIMITS.caption
        : LIMITS.line;
  return {
    kind,
    title: title.slice(0, LIMITS.title),
    lines: lines.slice(0, LIMITS.lines).map((l) => l.slice(0, longest)),
    // Only our own ids are allowed, so a forged link can't load images from elsewhere.
    photos: photos.filter((id) => PHOTO_ID.test(id)).slice(0, LIMITS.photos),
  };
}

/** Trims every screen and drops the ones that were left blank. */
export function finishedScreens(screens: Screen[]): Screen[] {
  return screens
    .map((s) => ({
      kind: s.kind,
      title: s.title.trim(),
      // Blank captions stay, so the others keep to their own picture.
      lines:
        s.kind === "photos"
          ? s.photos.map((_, i) => (s.lines[i] ?? "").trim())
          : s.lines.map((l) => l.trim()).filter(Boolean),
      photos: s.photos,
    }))
    .filter((s) => {
      if (s.kind === "card" || s.kind === "finale") return true;
      if (s.kind === "photos") return s.photos.length > 0;
      if (s.kind === "question") return s.title !== "";
      return s.lines.length > 0 || (s.kind === "text" && s.title !== "");
    });
}

export const photoUrl = (id: string) => `/api/photos/${id}`;

export function isLocalTime(value: string): boolean {
  return LOCAL_TIME.test(value) && !Number.isNaN(new Date(value).getTime());
}

/** "Ali, Sara" -> ["Ali", "Sara"], trimmed and de-duplicated. */
export function parseNames(input: string): string[] {
  const names = input
    .split(/[,،;\n]/)
    .map((n) => n.trim().slice(0, LIMITS.name))
    .filter(Boolean);
  return [...new Set(names)].slice(0, LIMITS.recipients);
}

/** In January people are still wishing for the current year; after that, the next one. */
export function wishYear(now: Date): number {
  return now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
}

/** Midnight on 1 January, or tomorrow's midnight when that has already passed. */
export function defaultOpensAt(occasion: Occasion, now: Date): string {
  if (occasion === "newyear" && now.getMonth() !== 0) return `${now.getFullYear() + 1}-01-01T00:00`;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00`;
}

export function headline(w: Pick<Wish, "occasion" | "to">): string {
  const greeting = {
    newyear: "Happy New Year",
    love: "This is for you",
    birthday: "Happy birthday",
  };
  return w.to ? `${greeting[w.occasion]}, ${w.to}` : greeting[w.occasion];
}

export function splitDuration(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor(s / 3600) % 24,
    minutes: Math.floor(s / 60) % 60,
    seconds: s % 60,
  };
}
