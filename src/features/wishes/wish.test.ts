import assert from "node:assert/strict";
import { test } from "node:test";
import { SONG } from "./music.ts";
import {
  decodeWish,
  defaultOpensAt,
  encodeWish,
  finishedScreens,
  parseNames,
  splitDuration,
  wishYear,
  type Wish,
} from "./wish.ts";

const photo = "0123456789abcdef01234567";
const wish: Wish = {
  occasion: "newyear",
  theme: "garnet",
  year: 2027,
  to: "Zoë",
  from: "نور",
  opensAt: "2027-01-01T00:00",
  code: "0412",
  hint: "The day we met",
  songs: ["ode", "auld"],
  screens: [
    { kind: "card", title: "", lines: ["Another year with you ❤️\nنیا سال مبارک"], photos: [] },
    { kind: "photos", title: "Hunza, May", lines: ["Us, freezing"], photos: [photo] },
    { kind: "text", title: "This year", lines: ["We moved.", "We laughed ☕"], photos: [] },
    { kind: "question", title: "One more year?", lines: ["Good."], photos: [] },
    { kind: "wheel", title: "Spin", lines: ["A trip", "Good news"], photos: [] },
  ],
};
const pack = (v: unknown, version = "2") =>
  version + btoa(JSON.stringify(v)).replace(/=+$/, "") + "z";

test("a wish survives the link, including Urdu, emoji and line breaks", () => {
  const code = encodeWish(wish);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeWish("#" + code), wish);
});

test("links made with the first, single-card format still open", () => {
  const old = decodeWish(pack([0, 1, 2027, "A", "B", "Hello", ["Your laugh"], 0], "1"));
  assert.equal(old?.theme, "rose");
  assert.deepEqual(
    old?.screens.map((s) => [s.kind, s.lines]),
    [
      ["card", ["Hello"]],
      ["notes", ["Your laugh"]],
    ],
  );
});

test("broken or tampered links are rejected", () => {
  const code = encodeWish(wish);
  const of = (screens: unknown) => pack([0, 0, 2027, "a", "b", 0, screens]);
  const bad = [
    "",
    "#",
    "hello",
    code.slice(0, -5),
    "2!!z",
    pack({}),
    of([]),
    of([[99, "", [], []]]),
  ];
  for (const b of [...bad, of([[0, "", [1], []]]), of("x")]) assert.equal(decodeWish(b), null, b);
});

test("songs: old links keep their tune, unknown ones are ignored, none is allowed", () => {
  const of = (occasion: number, songs?: unknown) =>
    decodeWish(pack([occasion, 0, 2027, "a", "b", 0, [[0, "", ["Hi"], []]], 0, "", songs]))?.songs;
  assert.deepEqual(of(0), ["auld"]);
  assert.deepEqual(of(1), ["starlight"]);
  assert.deepEqual(of(0, [5, 99, 0, 5, "x"]), ["ode", "auld"]);
  assert.deepEqual(of(0, []), []);
});

test("melody and chords of every song last equally long", () => {
  const beats = (part: [unknown, number][]) => part.reduce((sum, [, b]) => sum + b, 0);
  for (const { label, melody, chords } of Object.values(SONG))
    assert.equal(beats(melody), beats(chords), label);
});

test("links without a valid four-digit code open without one", () => {
  const card = [[0, "", ["Hi"], []]];
  for (const code of [undefined, 0, "12", "12345", "abcd"])
    assert.equal(decodeWish(pack([0, 0, 2027, "a", "b", 0, card, code]))?.code, null);
});

test("photos can only point at our own ids", () => {
  const screens = [[2, "", [], ["https://evil.example/x.png", "../../etc", photo]]];
  assert.deepEqual(decodeWish(pack([0, 0, 2027, "a", "b", 0, screens]))?.screens[0].photos, [
    photo,
  ]);
});

test("blank screens and blank texts are dropped", () => {
  const blank = { title: " ", lines: ["", " "], photos: [] };
  const kept = finishedScreens([
    { ...blank, kind: "photos" },
    { ...blank, kind: "question" },
    { ...blank, kind: "text", lines: ["", " hi "] },
    { ...blank, kind: "card" },
  ]);
  assert.deepEqual(
    kept.map((s) => [s.kind, s.lines]),
    [
      ["text", ["hi"]],
      ["card", []],
    ],
  );
});

test("captions stay with their own picture when others are blank", () => {
  const photos = [photo, photo.replace("0", "a"), photo.replace("0", "b")];
  const [kept] = finishedScreens([{ kind: "photos", title: "", lines: ["", " Hunza "], photos }]);
  assert.deepEqual(kept.lines, ["", "Hunza", ""]);
});

test("names are split, trimmed and de-duplicated", () => {
  assert.deepEqual(parseNames(" Ali, Sara ,,Ali\nOmar"), ["Ali", "Sara", "Omar"]);
  assert.deepEqual(parseNames("  "), []);
});

test("the year and opening time follow the calendar", () => {
  const eve = new Date(2026, 11, 31, 23, 59);
  const day = new Date(2027, 0, 1, 9);
  assert.equal(wishYear(eve), 2027);
  assert.equal(wishYear(day), 2027);
  assert.equal(defaultOpensAt("newyear", eve), "2027-01-01T00:00");
  assert.equal(defaultOpensAt("newyear", day), "2027-01-02T00:00");
  assert.equal(defaultOpensAt("birthday", new Date(2027, 1, 28)), "2027-03-01T00:00");
});

test("durations split into clock parts and never go negative", () => {
  assert.deepEqual(splitDuration(90061000), { days: 1, hours: 1, minutes: 1, seconds: 1 });
  assert.equal(splitDuration(-5).seconds, 0);
});
