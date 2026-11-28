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
    reasons.push(`That's ${words} words so far — a story needs a little more room than that.`);
  }
  if (!STORY_MARKERS.test(joined)) {
    sufficient = false;
    reasons.push("I haven't heard a real moment yet — a time, a place, a person, a decision.");
  }
  if (!TRADE_OFF_MARKERS.test(joined)) {
    sufficient = false;
    reasons.push("I haven't heard what you needed, or what you wouldn't bend on.");
  }
  if (orb.needsSignal && !orb.needsSignal.some((s) => joined.toLowerCase().includes(s))) {
    sufficient = false;
    reasons.push("I still don't know your pace — soon, slow, messages first, or meeting in person?");
  }
  if (sufficient) reasons.push("That's a real story, with a need behind it. I've got enough on this one.");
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
      return `What I hear is someone who thinks through a decision before acting on it — ${snippet}`;
    case "how-you-connect":
      return `What I hear is that closeness matters to you, and so does saying what you need — ${snippet}`;
    case "what-you-care-about":
      return `What I hear is a value you'd actually pay for — ${snippet}`;
    case "how-you-live":
      return `What I hear is a real rhythm to your week — ${snippet}`;
    case "what-you-are-looking-for":
      return `What I hear is a clear intent and pace — ${snippet}`;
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
      text: `I think I've got enough on this one — here's what I heard. ${paraphrase} One thing I'd use from this to match you: ${matchOn.toLowerCase()}. If that doesn't sound like you, tell me and we'll fix it.`,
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
  "Hello — welcome to the circle. Let's start building your circle — but first, we must build YOU.\n\nI'm the Mirror. I build your profile with you, by conversation, to find the core of who you really are. No photos, ever. No income, no wealth — everyone stands on the same floor here.\n\nAnd no carrot: we never dangle a life you could have, and we never charge to see who liked you. That's in our Foundations, if you want it in writing.\n\nFirst, I want to know why you're here — that tells me how to treat you. Then we'll go orb by orb, two quick choices each: I ask a sharp question, you tap the side that's you, and I tell you what it means. No essays, no interviews. When all five are full, the gate opens — and first, I introduce you to yourself. Then, as you walk, I'll introduce you to people one at a time, never a flood — and each one joins your Circle and stays. No swiping anyone away, no conversation starters, no accept or pass: in real life you don't pass on a person.";
