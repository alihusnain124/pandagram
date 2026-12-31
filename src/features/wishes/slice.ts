import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import { starter, suggestions, type Relation } from "./messages";
import { uploadPhotos } from "./thunk";
import {
  LIMITS,
  OCCASION_SONGS,
  type Occasion,
  type Screen,
  type ScreenKind,
  type SongId,
  type ThemeId,
} from "./wish";

export interface DraftScreen extends Screen {
  id: string;
}

export interface Draft {
  occasion: Occasion;
  relation: Relation;
  theme: ThemeId;
  to: string;
  from: string;
  opensAt: string | null;
  code: string | null;
  hint: string;
  songs: SongId[];
  screens: DraftScreen[];
}

export interface MadeWish {
  to: string;
  code: string;
}

export interface SentWish extends MadeWish {
  occasion: Occasion;
  madeAt: number;
}

export interface WishesState {
  draft: Draft;
  /** The screen being edited and previewed. */
  selected: string;
  /** Uploads in progress, and the last failure, by screen id. */
  uploads: Record<string, { pending: number; error: string | null }>;
  /** Links for the current draft, one per recipient. Cleared as soon as the draft changes. */
  made: MadeWish[];
  /** Kept in this browser only; see storage.ts. */
  sent: SentWish[];
}

function newScreen(
  kind: ScreenKind,
  id: string,
  { occasion, relation }: Pick<Draft, "occasion" | "relation">,
): DraftScreen {
  return { id, kind, photos: [], ...starter(kind, occasion, relation) };
}

const FIRST_STORY: ScreenKind[] = [
  "card",
  "text",
  "photos",
  "wheel",
  "balloons",
  "stars",
  "scratch",
  "letter",
  "finale",
];

export function firstDraft(): Draft {
  const about = { occasion: "newyear", relation: "friend" } as const;
  return {
    ...about,
    theme: "garnet",
    to: "",
    from: "",
    opensAt: null,
    // Filled in with the coming year once the browser's clock is known.
    code: "",
    hint: "The year that's starting",
    songs: OCCASION_SONGS.newyear,
    screens: FIRST_STORY.map((kind) => newScreen(kind, kind, about)),
  };
}

const initialState: WishesState = {
  draft: firstDraft(),
  selected: "card",
  uploads: {},
  made: [],
  sent: [],
};

const wishesSlice = createSlice({
  name: "wishes",
  initialState,
  reducers: {
    draftChanged(state, { payload }: PayloadAction<Partial<Omit<Draft, "screens">>>) {
      const { occasion, relation } = state.draft;
      Object.assign(state.draft, payload);
      state.made = [];
      if (!payload.occasion && !payload.relation) return;
      // Swap in fitting words, but never overwrite the user's own.
      if (!payload.songs && state.draft.songs.join() === OCCASION_SONGS[occasion].join())
        state.draft.songs = OCCASION_SONGS[state.draft.occasion];
      const messages = suggestions(occasion, relation);
      for (const s of state.draft.screens) {
        const was = starter(s.kind, occasion, relation);
        const untouched =
          (s.title === was.title && s.lines.join("\n") === was.lines.join("\n")) ||
          (s.kind === "card" && messages.includes(s.lines[0]));
        if (untouched) {
          Object.assign(s, starter(s.kind, state.draft.occasion, state.draft.relation));
        }
      }
    },
    draftRestored(state, { payload }: PayloadAction<Draft>) {
      state.draft = payload;
      state.selected = payload.screens[0].id;
    },
    screenSelected(state, { payload }: PayloadAction<string>) {
      state.selected = payload;
    },
    screenAdded: {
      prepare: (kind: ScreenKind) => ({ payload: { kind, id: nanoid(8) } }),
      reducer(state, { payload }: PayloadAction<{ kind: ScreenKind; id: string }>) {
        const { screens } = state.draft;
        if (screens.length >= LIMITS.screens) return;
        const screen = newScreen(payload.kind, payload.id, state.draft);
        // The finale stays last.
        const at = screens.at(-1)?.kind === "finale" ? screens.length - 1 : screens.length;
        screens.splice(at, 0, screen);
        state.selected = payload.id;
        state.made = [];
      },
    },
    screenChanged(state, { payload }: PayloadAction<{ id: string; patch: Partial<Screen> }>) {
      const screen = state.draft.screens.find((s) => s.id === payload.id);
      if (screen) Object.assign(screen, payload.patch);
      state.made = [];
    },
    screenMoved(state, { payload }: PayloadAction<{ id: string; by: 1 | -1 }>) {
      const { screens } = state.draft;
      const from = screens.findIndex((s) => s.id === payload.id);
      const to = from + payload.by;
      if (from < 0 || to < 0 || to >= screens.length) return;
      [screens[from], screens[to]] = [screens[to], screens[from]];
      state.made = [];
    },
    screenRemoved(state, { payload }: PayloadAction<string>) {
      const { screens } = state.draft;
      const at = screens.findIndex((s) => s.id === payload);
      if (at < 0 || screens.length === 1) return;
      screens.splice(at, 1);
      state.selected = screens[Math.min(at, screens.length - 1)].id;
      state.made = [];
    },
    wishesMade(state, { payload }: PayloadAction<SentWish[]>) {
      state.made = payload.map(({ to, code }) => ({ to, code }));
      const codes = new Set(payload.map((w) => w.code));
      state.sent = [...payload, ...state.sent.filter((w) => !codes.has(w.code))].slice(0, 50);
    },
    sentRestored(state, { payload }: PayloadAction<SentWish[]>) {
      state.sent = payload;
    },
    sentRemoved(state, { payload }: PayloadAction<string>) {
      state.sent = state.sent.filter((w) => w.code !== payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadPhotos.pending, (state, { meta }) => {
        const { screenId, files } = meta.arg;
        const pending = (state.uploads[screenId]?.pending ?? 0) + files.length;
        state.uploads[screenId] = { pending, error: null };
      })
      .addCase(uploadPhotos.fulfilled, (state, { meta, payload }) => {
        const { screenId, files } = meta.arg;
        state.uploads[screenId].pending -= files.length;
        state.uploads[screenId].error = payload.error;
        const screen = state.draft.screens.find((s) => s.id === screenId);
        if (!screen || !payload.ids.length) return;
        screen.photos = [...screen.photos, ...payload.ids].slice(0, LIMITS.photos);
        state.made = [];
      })
      .addCase(uploadPhotos.rejected, (state, { meta, error }) => {
        const { screenId, files } = meta.arg;
        state.uploads[screenId].pending -= files.length;
        state.uploads[screenId].error = error.message ?? "The upload failed. Try again.";
      });
  },
});

export const {
  draftChanged,
  draftRestored,
  screenAdded,
  screenChanged,
  screenMoved,
  screenRemoved,
  screenSelected,
  sentRemoved,
  sentRestored,
  wishesMade,
} = wishesSlice.actions;
export default wishesSlice.reducer;
