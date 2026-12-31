import { RELATIONS } from "./messages";
import { firstDraft, type Draft, type SentWish } from "./slice";
import { decodeWish, encodeWish, finishedScreens, LIMITS } from "./wish";

const SENT = "wishes:sent";
const DRAFT = "wishes:draft:2";
const OLD_DRAFT = "wishes:draft";

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: everything still works, it just isn't remembered.
  }
}

export function loadSent(): SentWish[] {
  const data = read(SENT);
  return Array.isArray(data)
    ? data.filter((w) => typeof w?.code === "string" && typeof w?.to === "string")
    : [];
}

export const saveSent = (sent: SentWish[]) => write(SENT, sent);

// The draft is stored in the link format, so reading it back gets the same validation.
export const saveDraft = (draft: Draft) =>
  write(DRAFT, {
    to: draft.to,
    relation: draft.relation,
    code: encodeWish({ ...draft, to: "", year: 0 }),
  });

export function loadDraft(): Draft | null {
  const saved = unpackDraft(read(DRAFT));
  if (saved) return saved;

  // Drafts from the first, plainer version: keep their words and pictures inside the new story.
  const old = unpackDraft(read(OLD_DRAFT));
  if (!old) return null;
  const { screens, code, hint } = firstDraft();
  for (const [i, screen] of finishedScreens(old.screens).entries()) {
    const at = screens.findIndex((s) => s.kind === screen.kind);
    const id = at < 0 ? `old-${i}` : screens[at].id;
    screens.splice(at < 0 ? screens.length - 1 : at, at < 0 ? 0 : 1, { ...screen, id });
  }
  return { ...old, code, hint, screens: screens.slice(0, LIMITS.screens) };
}

function unpackDraft(value: unknown): Draft | null {
  const data = value as { to?: unknown; relation?: unknown; code?: unknown } | null;
  const wish = typeof data?.code === "string" ? decodeWish(data.code) : null;
  if (!data || !wish) return null;
  return {
    occasion: wish.occasion,
    theme: wish.theme,
    from: wish.from,
    opensAt: wish.opensAt,
    code: wish.code,
    hint: wish.hint,
    songs: wish.songs,
    to: typeof data.to === "string" ? data.to : "",
    relation: RELATIONS.find((r) => r.id === data.relation)?.id ?? "friend",
    screens: wish.screens.map((s, i) => ({ ...s, id: `saved-${i}` })),
  };
}
