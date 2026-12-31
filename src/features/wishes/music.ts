import type { SongId } from "./wish";

// Every tune is synthesised, so there are no audio files to ship or license: the melodies are
// traditional or long out of copyright, and "Starlight" was written for this site.

/** Semitones from middle C (null is a rest), then the length in beats. */
type Note = [pitch: number | null, beats: number];
/** Notes picked one after another, every `step` beats, then left to ring for `beats`. */
type Chord = [pitches: number[], beats: number];
type Voice = "box" | "piano" | "harp" | "marimba";

export interface Song {
  label: string;
  mood: string;
  voice: Voice;
  /** Seconds per beat. */
  beat: number;
  step: number;
  melody: Note[];
  chords: Chord[];
}

const C = [-12, -5, 0, 4];
const F = [-7, 0, 5, 9];
const G = [-17, -5, -1, 2];
const BB = [-14, -7, -2, 2];
const AM = [-15, -8, -3, 0];

const ELISE_A: Note[] = [[4, 1], [3, 1], [4, 1], [-1, 1], [2, 1], [0, 1], [-3, 3]]; // prettier-ignore
const ELISE_UP: Note[] = [[-12, 1], [-8, 1], [-3, 1], [-1, 3]]; // prettier-ignore
const ELISE_AM: Chord = [[-15, -8, -3], 6];
const ELISE_E: Chord = [[-20, -8, -4], 6];

export const SONG: Record<SongId, Song> = {
  auld: {
    label: "Auld Lang Syne",
    mood: "The midnight one",
    voice: "box",
    beat: 0.62,
    step: 1,
    // prettier-ignore
    melody: [
      [0, 1], [5, 1.5], [5, 0.5], [5, 1], [9, 1], [7, 1.5], [5, 0.5], [7, 1], [9, 1],
      [5, 1.5], [5, 0.5], [9, 1], [12, 1], [14, 3], [14, 1], [12, 1.5], [9, 0.5], [9, 1], [5, 1],
      [7, 1.5], [5, 0.5], [7, 1], [9, 1], [5, 1.5], [2, 0.5], [2, 1], [0, 1], [5, 3],
    ],
    chords: [
      [[], 1],
      [F, 4],
      [C, 4],
      [F, 4],
      [BB, 4],
      [F, 4],
      [C, 4],
      [BB, 3],
      [C, 1],
      [F, 3],
    ],
  },
  canon: {
    label: "Canon in D",
    mood: "Slow and romantic",
    voice: "harp",
    beat: 0.56,
    step: 0.5,
    melody: [
      ...[6, 4, 2, 1, -1, -3, -1, 1].map((n): Note => [n, 2]),
      ...[2, 1, -1, -3, -5, -6, -5, -8].map((n): Note => [n, 2]),
      ...[2, 6, 9, 7, 6, 2, 6, 4, 2, -1, 2, 9, 7, 11, 9, 7].map((n): Note => [n, 1]),
    ],
    chords: [0, 1, 2].flatMap(() =>
      [
        [-10, -3, 2, 6],
        [-15, -8, -3, 1],
        [-13, -6, -1, 2],
        [-18, -11, -6, -3],
        [-17, -10, -5, -1],
        [-10, -3, 2, 6],
        [-17, -10, -5, -1],
        [-15, -8, -3, 1],
      ].map((notes): Chord => [notes, 2]),
    ),
  },
  birthday: {
    label: "Happy Birthday",
    mood: "Blow out the candles",
    voice: "marimba",
    beat: 0.55,
    step: 1,
    // prettier-ignore
    melody: [
      [0, 0.75], [0, 0.25], [2, 1], [0, 1], [5, 1], [4, 2],
      [0, 0.75], [0, 0.25], [2, 1], [0, 1], [7, 1], [5, 2],
      [0, 0.75], [0, 0.25], [12, 1], [9, 1], [5, 1], [4, 1], [2, 1],
      [10, 0.75], [10, 0.25], [9, 1], [5, 1], [7, 1], [5, 2],
    ],
    // prettier-ignore
    chords: [
      [[], 1], [[-7, 0, 5], 3], [[-12, -5, 4], 3], [[-12, -5, 4], 3], [[-7, 0, 5], 3],
      [[-7, 0, 5], 3], [[-14, -7, -2], 3], [[-7, 0], 2], [[-12], 1], [[-7, 0], 2],
    ],
  },
  starlight: {
    label: "Starlight",
    mood: "A quiet lullaby",
    voice: "box",
    beat: 0.6,
    step: 0.75,
    // prettier-ignore
    melody: [
      [7, 3], [4, 1.5], [4, 3], [0, 1.5], [9, 3], [5, 1.5], [7, 3], [2, 1.5],
      [12, 3], [11, 1.5], [9, 3], [7, 1.5], [5, 3], [9, 1.5], [7, 4.5],
    ],
    chords: [C, AM, F, G, C, AM, F, G].map((c): Chord => [[...c, c[2], c[1]], 4.5]),
  },
  elise: {
    label: "Für Elise",
    mood: "Tender piano",
    voice: "piano",
    beat: 0.2,
    step: 1,
    // prettier-ignore
    melody: [
      [4, 1], [3, 1],
      ...ELISE_A, ...ELISE_UP, [-8, 1], [-4, 1], [-1, 1], [0, 3], [-8, 1], [4, 1], [3, 1],
      ...ELISE_A, ...ELISE_UP, [-8, 1], [0, 1], [-1, 1], [-3, 3], [-1, 1], [0, 1], [2, 1],
      [4, 3], [-5, 1], [5, 1], [4, 1], [2, 3], [-7, 1], [4, 1], [2, 1],
      [0, 3], [-8, 1], [2, 1], [0, 1], [-1, 3], [-8, 1], [4, 1], [3, 1],
      ...ELISE_A, ...ELISE_UP, [-8, 1], [0, 1], [-1, 1], [-3, 6],
    ],
    // prettier-ignore
    chords: [
      [[], 8], ELISE_AM, ELISE_E, ELISE_AM, [[], 6], ELISE_AM, ELISE_E, ELISE_AM,
      [[-12, -5, 0], 6], [[-17, -5, -1], 6], ELISE_AM, ELISE_E,
      [[], 6], ELISE_AM, ELISE_E, ELISE_AM,
    ],
  },
  ode: {
    label: "Ode to Joy",
    mood: "Bright and happy",
    voice: "marimba",
    beat: 0.42,
    step: 1,
    // prettier-ignore
    melody: [
      [4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1],
      [0, 1], [0, 1], [2, 1], [4, 1], [4, 1.5], [2, 0.5], [2, 2],
      [4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1],
      [0, 1], [0, 1], [2, 1], [4, 1], [2, 1.5], [0, 0.5], [0, 2],
    ],
    // prettier-ignore
    chords: [
      [C, 4], [G, 4], [C, 4], [G, 4], [C, 4], [G, 4], [C, 4], [[-17, -5], 2], [[-12, 0], 2],
    ],
  },
};

/** The overtones of each instrument as [frequency ratio, level], and how long a note rings. */
const VOICE: Record<Voice, { wave: OscillatorType; partials: [number, number][]; ring: number }> = {
  box: { wave: "sine", partials: [[1, 1], [2, 0.25]], ring: 0.9 }, // prettier-ignore
  piano: { wave: "triangle", partials: [[1, 1], [2, 0.18]], ring: 0.8 }, // prettier-ignore
  harp: { wave: "triangle", partials: [[1, 0.9], [3, 0.06]], ring: 1.6 }, // prettier-ignore
  marimba: { wave: "sine", partials: [[1, 1.1], [4, 0.22]], ring: 0.25 }, // prettier-ignore
};

export interface Player {
  next: () => void;
  stop: () => void;
}

let playing: Player | null = null;

/**
 * Plays the songs in order, over and over. Must be called from a tap. Only one player sounds at a
 * time: starting another stops this one. `onSong` hears which song is on, and null once stopped.
 */
export function playSongs(songs: SongId[], onSong: (song: SongId | null) => void): Player {
  playing?.stop();
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0.2;
  out.connect(ctx.destination);
  // A soft echo, so the notes don't sound dry.
  const echo = ctx.createDelay(1);
  const feedback = ctx.createGain();
  echo.delayTime.value = 0.28;
  feedback.gain.value = 0.25;
  echo.connect(feedback).connect(echo);
  feedback.connect(out);

  let at = 0;
  let timer = 0;
  let bus: GainNode;

  function note(voice: Voice, pitch: number, start: number, length: number, level: number) {
    const { wave, partials, ring } = VOICE[voice];
    const end = start + length + ring;
    for (const [ratio, share] of partials) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = 261.63 * 2 ** (pitch / 12) * ratio;
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(level * share, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.001, end);
      osc.connect(env).connect(bus);
      osc.start(start);
      osc.stop(end);
    }
  }

  function play() {
    const id = songs[at % songs.length];
    const { voice, beat, step, melody, chords } = SONG[id];
    bus = ctx.createGain();
    bus.connect(out);
    bus.connect(echo);
    const start = ctx.currentTime + 0.12;
    let t = start;
    for (const [pitch, beats] of melody) {
      // The melody sits an octave above where it is written.
      if (pitch !== null) note(voice, pitch + 12, t, beats * beat, 0.8);
      t += beats * beat;
    }
    const end = t;
    t = start;
    for (const [pitches, beats] of chords) {
      pitches.forEach((p, i) => note(voice, p, t + i * step * beat, step * beat, 0.32));
      t += beats * beat;
    }
    timer = window.setTimeout(next, (end - ctx.currentTime + 1.4) * 1000);
    onSong(id);
  }

  function fade() {
    clearTimeout(timer);
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }

  function next() {
    fade();
    at++;
    play();
  }

  const player = {
    next,
    stop() {
      if (playing !== player) return;
      playing = null;
      fade();
      setTimeout(() => void ctx.close(), 400);
      onSong(null);
    },
  };
  playing = player;
  play();
  return player;
}
