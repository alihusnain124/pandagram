import type { Occasion, Screen, ScreenKind } from "./wish";

export const RELATIONS = [
  { id: "friend", label: "Friend" },
  { id: "wife", label: "Wife" },
  { id: "husband", label: "Husband" },
  { id: "partner", label: "Partner" },
  { id: "parent", label: "Parent" },
  { id: "sibling", label: "Sibling" },
  { id: "colleague", label: "Colleague" },
] as const;

export type Relation = (typeof RELATIONS)[number]["id"];

const SPOUSE = [
  "Of everything this year gave me, the ordinary days with you were the best part. I'd like a lot more of them, please.",
  "I married the right person, and every year I get a little more smug about it. Here's to another one, side by side.",
  "Thank you for being home, whatever the year looked like outside. I love you more than I manage to say out loud.",
];

const NEW_YEAR: Record<Relation, string[]> = {
  wife: SPOUSE,
  husband: SPOUSE,
  partner: [
    "My favourite thing about this year was you. My only plan for the next one is more of the same.",
    "At midnight I'll be thinking about you, which is also what I do the rest of the time.",
    "A new year, and the same wish as always: you, me, and nowhere we have to be.",
  ],
  friend: [
    "Thanks for the late calls, the bad jokes and for always picking up. Let's make next year louder.",
    "You made a strange year a good one. I hope the next one is as kind to you as you are to everyone else.",
    "We said we'd meet more this year. We didn't. Next year, I'm showing up at your door.",
  ],
  parent: [
    "Everything good I managed this year started with something you taught me. I hope this year gives a little of it back.",
    "I don't say it enough: thank you, for all of it. I wish you health, rest, and more visits from me.",
    "Another year of your prayers and your phone calls. I'm luckier than I let on. I love you.",
  ],
  sibling: [
    "You're still annoying, and still the first person I want to tell everything. Have a brilliant year.",
    "Same family, same jokes, one more year. I'm glad it's you I got stuck with.",
    "I hope this is the year it all works out for you. If it doesn't, you know where I live.",
  ],
  colleague: [
    "Thank you for making the hard weeks easier this year. I hope you get a proper rest and a great start.",
    "It's been a pleasure working with you. Wishing you good health and good news in the new year.",
    "Here's to fewer meetings, better coffee and a year you're proud of.",
  ],
};

const ROMANTIC: Relation[] = ["wife", "husband", "partner"];

const LOVE = {
  romantic: [
    "No occasion. I was just thinking about you and wanted you to know it.",
    "If I could choose again, knowing everything, I'd still choose you. Every time.",
    "You make the small things feel like the whole point. I love you.",
  ],
  other: [
    "No occasion. I'm just really glad you're in my life, and I don't say it enough.",
    "You've helped me more than you probably know. Thank you for being you.",
    "Thinking of you today. I hope someone is as good to you as you are to me.",
  ],
};

const BIRTHDAY = {
  romantic: [
    "Today is my favourite date on the calendar, because it's the reason I have you. Happy birthday, my love.",
    "Another year of you. I can't think of a better thing to celebrate.",
    "I hope today feels the way you make me feel. Cake first, though.",
  ],
  other: [
    "I hope today is full of good food, good people and no responsibilities at all.",
    "One more year of you being you. The rest of us are lucky. Have a wonderful day.",
    "Wishing you a year that surprises you in all the right ways.",
  ],
};

export function suggestions(occasion: Occasion, relation: Relation): string[] {
  if (occasion === "newyear") return NEW_YEAR[relation];
  const set = occasion === "love" ? LOVE : BIRTHDAY;
  return ROMANTIC.includes(relation) ? set.romantic : set.other;
}

/** What a new screen says before anyone edits it, so a wish is lively from the first second. */
export function starter(
  kind: ScreenKind,
  occasion: Occasion,
  relation: Relation,
): Pick<Screen, "title" | "lines"> {
  const romantic = ROMANTIC.includes(relation);
  const messages = suggestions(occasion, relation);
  switch (kind) {
    case "card":
      return { title: "", lines: [messages[0]] };
    case "letter":
      return { title: "", lines: [messages[1]] };
    case "photos":
      return { title: "", lines: [] };
    case "text":
      return occasion === "newyear"
        ? {
            title: "This year had a lot in it",
            lines: ["Some good days.", "Some long ones.", "And you, in the best of them."],
          }
        : {
            title: "I've been meaning to say",
            lines: [
              "You make people feel at home.",
              "You make me laugh.",
              "You make it look easy.",
            ],
          };
    case "balloons":
      return {
        title: "I wish you",
        lines: ["Good health", "More laughing", "Less worrying", "A proper holiday"],
      };
    case "stars":
      return {
        title: "What I see in you",
        lines: [
          "You're kind",
          "You're funny",
          "You show up",
          romantic ? "You're mine" : "You're one of a kind",
        ],
      };
    case "notes":
      return {
        title: "Little things about you",
        lines: ["Your laugh", "Your terrible jokes", "How you listen", "Your honesty"],
      };
    case "wheel":
      return {
        title: occasion === "newyear" ? "Spin for your year" : "Spin the wheel",
        lines: [
          "A big trip",
          "Good news",
          "Lazy Sundays",
          "Great food",
          "New friends",
          romantic ? "A long hug" : "A lucky day",
        ],
      };
    case "scratch":
      return {
        title: "I have a secret",
        lines: [romantic ? "I'd choose you again tomorrow." : "You're one of my favourite people."],
      };
    case "question":
      return romantic
        ? { title: "Will you be mine for another year?", lines: ["I knew it."] }
        : { title: "Can we meet up soon?", lines: ["It's a plan. You pick the place."] };
    case "finale":
      return {
        title: "",
        lines: [
          { newyear: "Let's make it a good one.", love: "Always.", birthday: "Now make a wish." }[
            occasion
          ],
        ],
      };
  }
}
