// The story — the Mirror's running narrative about the person, built from
// the first answer onward. Basics first, deeper as it learns more. Every
// line is either a direct echo of what the user actually said or a
// paraphrase the user can recognise and correct. The guide never invents
// a detail the user didn't give it.
// The recognition loop is the point: the user reads a line, says "yeah,
// that's true", and that confidence is what makes them share the next,
// deeper thing — and knowing themselves better is what makes them trust
// the matches that follow.

import type { OrbId, OrbState } from "./orbs";

export interface ArrivalAnswers {
  why: string;
  lookingFor: string;
  experience: string;
}

export const EMPTY_ARRIVAL: ArrivalAnswers = { why: "", lookingFor: "", experience: "" };

export const ARRIVAL_QUESTIONS: { key: keyof ArrivalAnswers; question: string; hint: string }[] = [
  {
    key: "why",
    question: "Why are you here?",
    hint: "No wrong answer. It tells me how to treat you.",
  },
  {
    key: "lookingFor",
    question: "What are you looking for?",
    hint: "In your own words.",
  },
  {
    key: "experience",
    question: "What's your experience with dating been like?",
    hint: "The good and the bad — whatever's true.",
  },
];

function firstSentence(text: string): string {
  const m = text.trim().match(/^[^.!?]+[.!?]?/);
  return m ? m[0].trim() : text.trim().slice(0, 140);
}

/**
 * The guide's understanding reply to one arrival answer. Always starts
 * from "I understand" — it has to land as recognition, not as a question.
 */
export function arrivalReply(key: keyof ArrivalAnswers, answer: string): string {
  const lower = answer.toLowerCase();
  if (key === "why") {
    if (/last chance|one last|giving .* (one|another) (try|shot|chance)/.test(lower)) {
      return "I get it — you've been through the wringer, and this is one last real try. I'll remember that.";
    }
    if (/settle/.test(lower)) {
      return "Got it. You want to settle down with someone real — not another round of almosts.";
    }
    return `I get it. ${firstSentence(answer)} — that's where we start.`;
  }
  if (key === "lookingFor") {
    if (/serious|long[- ]term|settle|real connection|true connection/.test(lower)) {
      return "Got it — something serious, a real connection. I'll hold you to that when I introduce you to people.";
    }
    return `Got it. ${firstSentence(answer)} — I'll keep that in front of me.`;
  }
  if (/frustrat|tired|sick of|swip|ghost|shallow|noise|exhaust/.test(lower)) {
    return "I get it. The swiping, the noise, being a profile instead of a person — we're not doing that here. One person at a time, and only after you've met yourself first.";
  }
  return `I get it. ${firstSentence(answer)} — thanks for trusting me with that.`;
}

export interface StoryLine {
  id: string;
  text: string;
  /** True once the user has confirmed this line sounds like them. */
  confirmed: boolean;
  source: "arrival" | OrbId;
}

function arrivalLine(key: keyof ArrivalAnswers, answer: string): string {
  const lower = answer.toLowerCase();
  if (key === "why") {
    if (/last chance|one last/.test(lower)) {
      return "You're giving dating apps one last chance — you came here because this approach feels different.";
    }
    if (/settle/.test(lower)) {
      return "You're here to settle down with someone real.";
    }
    if (/connection/.test(lower)) {
      return "You're here to find an actual true connection.";
    }
    return `You arrived here because: "${firstSentence(answer)}"`;
  }
  if (key === "lookingFor") {
    if (/serious|long[- ]term|settle/.test(lower)) {
      return "You're looking for something serious — a real connection, not a fling.";
    }
    return `What you're looking for: "${firstSentence(answer)}"`;
  }
  if (/frustrat|tired|sick of|swip|ghost|shallow|noise|exhaust/.test(lower)) {
    return "Dating apps have left you tired — the swiping, the noise, the feeling of being a profile instead of a person.";
  }
  return `Your experience so far: "${firstSentence(answer)}"`;
}

/** The story so far, in the order it was written. */
export function buildStoryLines(
  arrival: ArrivalAnswers,
  states: Record<OrbId, OrbState>
): StoryLine[] {
  const lines: StoryLine[] = [];
  (Object.keys(arrival) as (keyof ArrivalAnswers)[]).forEach((key) => {
    const answer = arrival[key].trim();
    if (answer) {
      lines.push({ id: `arrival-${key}`, text: arrivalLine(key, answer), confirmed: false, source: "arrival" });
    }
  });
  const order: OrbId[] = ["who-you-are", "how-you-connect", "what-you-care-about", "how-you-live", "what-you-are-looking-for"];
  for (const id of order) {
    const st = states[id];
    // Primary path: confirmed strategic pieces — each one is a story line
    // the user already said "yes, that's me" to, so it's confirmed by definition.
    if (st.pieces && st.pieces.length > 0) {
      for (const piece of st.pieces) {
        lines.push({ id: `orb-${id}-${piece.questionId}`, text: piece.storyLine, confirmed: true, source: id });
      }
    } else if (st.sufficient && st.paraphrase) {
      // Free-text fallback path: one paraphrase line per orb.
      lines.push({ id: `orb-${id}`, text: st.paraphrase, confirmed: Boolean(st.confirmed), source: id });
    }
  }
  return lines;
}

/** How deep the story has got — used for the "getting clearer" note. */
export function storyDepth(states: Record<OrbId, OrbState>): number {
  return (Object.keys(states) as OrbId[]).filter((id) => states[id].sufficient).length;
}
