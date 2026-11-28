// The Mirror — draft-mode engine for v0.
// When ANTHROPIC_API_KEY is set, /api/mirror calls Claude live (see
// lib/claude.ts). When it is not set, this file runs the whole conversation
// on-device: scripted, transparent, and honest about being a draft.
// The sufficiency rule is the same either way, and it is shown to the user:
// one real story or example plus a stated need or trade-off — not adjectives,
// not a bare MBTI letter.
//
// Operational test (from the five-orbs spec): the Mirror must be able to
// paraphrase the orb back in one or two sentences the user recognises as
// true, and name one thing it would use from that orb to match on. If it
// can't do both, the orb isn't sufficient yet — it asks one more question,
// it doesn't guess.

import { ORBS, type OrbDefinition, type OrbId } from "./orbs";

export interface MirrorReply {
  text: string;
  /** The Mirror's paraphrase of what it heard, for the user to confirm. */
  paraphrase: string;
  /** One concrete thing the Mirror would match on from this orb. */
  matchOn: string;
  /** True when the Mirror judges this orb sufficient after this answer. */
  sufficient: boolean;
  /** True when the Mirror still needs one more answer on this orb. */
  needsMore: boolean;
  mode: "draft" | "claude";
}

const STORY_MARKERS =
  /\b(when|then|after|before|because|so i|i decided|i chose|i said|i told|i went|i stayed|i left|last week|last month|last year|yesterday|once|that day|that night|my friend|my partner|my mom|my dad|my sister|my brother)\b/i;

const TRADE_OFF_MARKERS =
  /\b(gave up|wouldn't|won't|never|always|chose|instead|rather|cost|hard|difficult|compromise|non-negotiable|need|needed|important to me)\b/i;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Transparent sufficiency check. Deliberately simple and explainable in v0:
 * - at least ~30 words across the orb's answers (a story, not a label),
 * - a concrete story marker (a time, a person, a decision),
 * - a need or trade-off marker,
 * - for Orb 5, a pace signal as well.
 * The Mirror shows the user which of these it heard, so "sufficient" is a
 * judgement stated out loud, not a hidden score.
 */
export function checkSufficient(orb: OrbDefinition, answers: string[]): { sufficient: boolean; reasons: string[] } {
  const joined = answers.join(" ");
  const words = wordCount(joined);
  const reasons: string[] = [];
  let sufficient = true;

  if (words < 30) {
    sufficient = false;
    reasons.push(`That's ${words} words — a story needs a little more room.`);
  }
  if (!STORY_MARKERS.test(joined)) {
    sufficient = false;
    reasons.push("I need a real moment — a time, a place, a decision.");
  }
  if (!TRADE_OFF_MARKERS.test(joined)) {
    sufficient = false;
    reasons.push("What did you need — or what wouldn't you bend on?");
  }
  if (orb.needsSignal && !orb.needsSignal.some((s) => joined.toLowerCase().includes(s))) {
    sufficient = false;
    reasons.push("And your pace — soon, slow, messages first?");
  }
  if (sufficient) reasons.push("That's a real story, with a need behind it. Got enough on this one.");
  return { sufficient, reasons };
}

function firstSentence(text: string): string {
  const m = text.trim().match(/^[^.!?]+[.!?]?/);
  return m ? m[0].trim() : text.trim().slice(0, 140);
}

function paraphraseFor(orb: OrbDefinition, answers: string[]): string {
  const joined = answers.join(" ");
  const snippet = firstSentence(joined);
  switch (orb.id) {
    case "who-you-are":
      return `Someone who thinks before acting — ${snippet}`;
    case "how-you-connect":
      return `Closeness matters to you, and so does saying what you need — ${snippet}`;
    case "what-you-care-about":
      return `A value you'd actually pay for — ${snippet}`;
    case "how-you-live":
      return `A real rhythm to your week — ${snippet}`;
    case "what-you-are-looking-for":
      return `Clear intent and pace — ${snippet}`;
    default:
      return snippet;
  }
}

function matchOnFor(orb: OrbDefinition): string {
  switch (orb.id) {
    case "who-you-are":
      return "How you make decisions under pressure";
    case "how-you-connect":
      return "How you handle closeness and conflict";
    case "what-you-care-about":
      return "Shared direction — and your non-negotiables";
    case "how-you-live":
      return "Whether your ordinary weeks would feel good together";
    case "what-you-are-looking-for":
      return "Intent and pace — so neither of you is rushed or held back";
    default:
      return "The core of who you are";
  }
}

/** Draft-mode Mirror reply for one orb, given all answers so far. */
export function draftMirrorReply(orbId: OrbId, answers: string[]): MirrorReply {
  const orb = ORBS.find((o) => o.id === orbId) ?? ORBS[0];
  const { sufficient, reasons } = checkSufficient(orb, answers);
  const paraphrase = paraphraseFor(orb, answers);
  const matchOn = matchOnFor(orb);

  if (sufficient) {
    return {
      text: `Got enough on this one. ${paraphrase} I'd match you on ${matchOn.toLowerCase()}. If that's off, tell me and we'll fix it.`,
      paraphrase,
      matchOn,
      sufficient: true,
      needsMore: false,
      mode: "draft",
    };
  }

  const askedOnce = answers.length >= 1;
  return {
    text: `${reasons.join(" ")} ${askedOnce ? orb.followUp : orb.prompt}`,
    paraphrase,
    matchOn,
    sufficient: false,
    needsMore: true,
    mode: "draft",
  };
}

export const MIRROR_INTRO =
  "Hello — welcome to the circle. First, we build YOU.\n\nI'm the Mirror. I get to know you by talking, then I introduce you to people — one at a time, never a flood. No photos. No income, no wealth — same floor for everyone.\n\nNo carrot, either: we never dangle a life you could have, and we never charge to see who liked you.\n\nFirst, why are you here? Then two quick choices per orb. When all five are full, the gate opens — and first, you meet yourself.";
