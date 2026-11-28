// The 5 orbs — draft names, approved by Greg 2026-11-28 as "feel right,
// adjust later". Each orb is a category of a person, filled by conversation
// with the Mirror. Matching uses ONLY these five orbs.
// Hard rule: no income, wealth, or lavish-lifestyle field exists anywhere
// in this app, in the schema, or in matching. Everyone stands on the same
// foundational floor.

export type OrbId = "who-you-are" | "how-you-connect" | "what-you-care-about" | "how-you-live" | "what-you-are-looking-for";

export interface OrbDefinition {
  id: OrbId;
  number: number;
  name: string;
  short: string;
  prompt: string;
  followUp: string;
  /** What "sufficient" means for this orb, in plain words shown to the user. */
  sufficientMeans: string;
  notSufficient: string;
  /** What this orb is used for when matching two people. */
  matchingRole: string;
  /** A word/phrase the AI looks for to know pace or need was actually stated (orb 5). */
  needsSignal?: string[];
}

export const ORBS: OrbDefinition[] = [
  {
    id: "who-you-are",
    number: 1,
    name: "Who you are",
    short: "Core personality — how you think and decide.",
    prompt:
      "Tell me about a real decision you made recently — one that shows how you think. What was the situation, what did you do, and why that way?",
    followUp:
      "That's a good start. Can you give me one more moment — a time you acted on instinct, or went against what people expected of you?",
    sufficientMeans:
      "One real decision or moment showing how you think, plus how you'd describe your own wiring in your own words.",
    notSufficient: 'Adjectives only ("I\'m chill", "I\'m driven") or an MBTI letter with no story behind it.',
    matchingRole: "Compatibility core — with Orb 2, decides who you'd actually vibe with.",
  },
  {
    id: "how-you-connect",
    number: 2,
    name: "How you connect",
    short: "Closeness, conflict, what you need from someone.",
    prompt:
      "Think of a relationship that mattered to you — a friend, a partner, family. Tell me about a moment of closeness, or a conflict and how it actually went.",
    followUp:
      "Thank you for that. What did you need in that moment — and did you say it out loud?",
    sufficientMeans:
      "One real relationship moment — closeness, a conflict and how it went, or what you needed and said so.",
    notSufficient: '"I like deep conversations" or a generic attachment label with no moment behind it.',
    matchingRole: "Compatibility core — with Orb 1, decides who you'd actually vibe with.",
  },
  {
    id: "what-you-care-about",
    number: 3,
    name: "What you care about",
    short: "Values, direction, non-negotiables.",
    prompt:
      "Tell me about something you chose, gave up, or wouldn't bend on — a value with a real trade-off behind it. What did it cost you?",
    followUp:
      "And what's one thing you won't compromise on in a partner — not a preference, a real non-negotiable?",
    sufficientMeans:
      "One value with a trade-off behind it, plus one non-negotiable.",
    notSufficient: "A list of interests or causes with no stakes.",
    matchingRole: "Veto layer — shared direction and non-negotiables filter people out before vibe is considered.",
  },
  {
    id: "how-you-live",
    number: 4,
    name: "How you live",
    short: "Energy, social rhythm, humour, everyday life.",
    prompt:
      "Walk me through a normal week for you. When do you feel most alive, when do you need to recharge, and what does an ordinary good day look like?",
    followUp:
      "What makes you laugh — and what does a week look like when it's going badly?",
    sufficientMeans:
      "One concrete week-in-the-life picture: energy, social rhythm, humour, a typical day.",
    notSufficient: '"I like going out / staying in" with no texture.',
    matchingRole: "Weekly-rhythm fit — whether two people would enjoy the same ordinary week.",
  },
  {
    id: "what-you-are-looking-for",
    number: 5,
    name: "What you're looking for",
    short: "Intent and pace — plus physical preferences, in words.",
    prompt:
      "What are you actually looking for here, and how fast or slow do you want it to go? What would a good first step look like? If you have physical preferences, say them in your own words — there's no photo here, and there never will be.",
    followUp:
      "To be clear on pace: are you looking to meet soon, take it slow over messages first, or something in between?",
    sufficientMeans:
      "Intent + pace, stated plainly — what a good first step looks like. Physical preferences may be stated in words; they are never shown as a photo.",
    notSufficient: '"See where it goes" with no pace at all.',
    matchingRole: "Pace gate — two people can be compatible and still wrong for each other right now if their intent or pace differ.",
    needsSignal: ["soon", "slow", "fast", "take my time", "meet", "message", "in person", "gradual", "right away", "no rush"],
  },
];

export const GATE_OPEN_INTRO_COUNT = 3;

export interface OrbState {
  id: OrbId;
  answers: string[];
  sufficient: boolean;
  paraphrase: string;
  matchOn: string;
  /** True once the user has confirmed the paraphrase sounds like them. */
  confirmed?: boolean;
}

export function emptyOrbStates(): Record<OrbId, OrbState> {
  const out = {} as Record<OrbId, OrbState>;
  for (const orb of ORBS) {
    out[orb.id] = { id: orb.id, answers: [], sufficient: false, paraphrase: "", matchOn: "" };
  }
  return out;
}

export function gateOpen(states: Record<OrbId, OrbState>): boolean {
  return ORBS.every((orb) => states[orb.id].sufficient);
}

export function sufficientCount(states: Record<OrbId, OrbState>): number {
  return ORBS.filter((orb) => states[orb.id].sufficient).length;
}
