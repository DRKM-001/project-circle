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
      "I'll ask you a few sharp questions — tap the side that's you, and I'll tell you what it means.",
    followUp:
      "That's a good start. Can you give me one more moment — a time you acted on instinct, or went against what people expected of you?",
    sufficientMeans:
      "Two confirmed pieces — two moments where you tapped a side and said 'yes, that's me'.",
    notSufficient: 'Adjectives only ("I\'m chill", "I\'m driven") or an MBTI letter with no story behind it.',
    matchingRole: "Compatibility core — with Orb 2, decides who you'd actually vibe with.",
  },
  {
    id: "how-you-connect",
    number: 2,
    name: "How you connect",
    short: "Closeness, conflict, what you need from someone.",
    prompt:
      "A few sharp questions about how you connect — tap the side that's you.",
    followUp:
      "Thank you for that. What did you need in that moment — and did you say it out loud?",
    sufficientMeans:
      "Two confirmed pieces about how you connect.",
    notSufficient: '"I like deep conversations" or a generic attachment label with no moment behind it.',
    matchingRole: "Compatibility core — with Orb 1, decides who you'd actually vibe with.",
  },
  {
    id: "what-you-care-about",
    number: 3,
    name: "What you care about",
    short: "Values, direction, non-negotiables.",
    prompt:
      "A few sharp questions about what you care about — tap the side that's you.",
    followUp:
      "And what's one thing you won't compromise on in a partner — not a preference, a real non-negotiable?",
    sufficientMeans:
      "Two confirmed pieces about what you care about.",
    notSufficient: "A list of interests or causes with no stakes.",
    matchingRole: "Veto layer — shared direction and non-negotiables filter people out before vibe is considered.",
  },
  {
    id: "how-you-live",
    number: 4,
    name: "How you live",
    short: "Energy, social rhythm, humour, everyday life.",
    prompt:
      "A few sharp questions about how you live — tap the side that's you.",
    followUp:
      "What makes you laugh — and what does a week look like when it's going badly?",
    sufficientMeans:
      "Two confirmed pieces about how you live.",
    notSufficient: '"I like going out / staying in" with no texture.',
    matchingRole: "Weekly-rhythm fit — whether two people would enjoy the same ordinary week.",
  },
  {
    id: "what-you-are-looking-for",
    number: 5,
    name: "What you're looking for",
    short: "Intent and pace — plus physical preferences, in words.",
    prompt:
      "A few sharp questions about what you're looking for — tap the side that's you. Physical preferences in words, never photos.",
    followUp:
      "To be clear on pace: are you looking to meet soon, take it slow over messages first, or something in between?",
    sufficientMeans:
      "Two confirmed pieces about intent and pace.",
    notSufficient: '"See where it goes" with no pace at all.',
    matchingRole: "Pace gate — two people can be compatible and still wrong for each other right now if their intent or pace differ.",
    needsSignal: ["soon", "slow", "fast", "take my time", "meet", "message", "in person", "gradual", "right away", "no rush"],
  },
];

/** One locked puzzle piece: a strategic question the user answered by tapping a side. */
export interface ConfirmedPiece {
  questionId: string;
  poleId: "A" | "B";
  trait: string;
  storyLine: string;
  knowledge: string;
  /** Spectrum axis this piece sits on, and where on it (0-100). Mirrors lib/questions.ts. */
  axis: string;
  axisLow: string;
  axisHigh: string;
  degree: number;
}

export interface OrbState {
  id: OrbId;
  answers: string[];
  sufficient: boolean;
  paraphrase: string;
  matchOn: string;
  /** True once the user has confirmed the paraphrase sounds like them. */
  confirmed?: boolean;
  /** Confirmed strategic pieces. 2 pieces = sufficient (the primary path). */
  pieces?: ConfirmedPiece[];
}

export function emptyOrbStates(): Record<OrbId, OrbState> {
  const out = {} as Record<OrbId, OrbState>;
  for (const orb of ORBS) {
    out[orb.id] = { id: orb.id, answers: [], sufficient: false, paraphrase: "", matchOn: "", pieces: [] };
  }
  return out;
}

export function gateOpen(states: Record<OrbId, OrbState>): boolean {
  return ORBS.every((orb) => states[orb.id].sufficient);
}

export function sufficientCount(states: Record<OrbId, OrbState>): number {
  return ORBS.filter((orb) => states[orb.id].sufficient).length;
}
