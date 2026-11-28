// First intro cards — SAMPLE data for the v0 prototype only.
// These are fictional demo people, clearly labelled as samples, so Greg can
// feel the intro card without any real user data. No photos anywhere.
// No conversation starters, no accept/pass — people the seer introduces
// join your Circle and stay (Greg, 2026-11-28). Introduced ≠ met yet:
// how you interact with them is still undecided.

export interface BigFive {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number; // shown as "steadiness" (inverted) in the UI
}

export interface SampleIntro {
  id: string;
  firstName: string;
  mbti: string;
  bigFive: BigFive;
  whyYouWouldVibe: string;
  sharedContext: string;
  /** Which orbs drove this intro, so the user can see the reasoning. */
  matchedOn: string[];
}

export const SAMPLE_INTROS: SampleIntro[] = [
  {
    id: "sample-1",
    firstName: "Mara",
    mbti: "ENFJ",
    bigFive: { openness: 82, conscientiousness: 74, extraversion: 78, agreeableness: 88, neuroticism: 34 },
    whyYouWouldVibe:
      "You both decide with your gut and then check it against your values — and you both say what you need instead of letting it sit. She looks for the same kind of closeness you described: steady, direct, no games.",
    sharedContext: "Slow mornings, long walks, and a week that leaves room for people.",
    matchedOn: ["Who you are", "How you connect", "How you live"],
  },
  {
    id: "sample-2",
    firstName: "Jonás",
    mbti: "INFP",
    bigFive: { openness: 90, conscientiousness: 61, extraversion: 38, agreeableness: 84, neuroticism: 42 },
    whyYouWouldVibe:
      "He's an introvert who goes deep with a few people rather than wide with many — the same shape of connection you described. Your non-negotiables line up, and your paces match: slow to start, serious once it starts.",
    sharedContext: "Recharges alone, shows up fully for the people he chooses.",
    matchedOn: ["How you connect", "What you care about", "What you're looking for"],
  },
  {
    id: "sample-3",
    firstName: "Priya",
    mbti: "ESTJ",
    bigFive: { openness: 64, conscientiousness: 91, extraversion: 66, agreeableness: 72, neuroticism: 28 },
    whyYouWouldVibe:
      "She brings the steadiness you said you want — reliable, consistent, says what she'll do and does it. You both want security to mean showing up, not showing off.",
    sharedContext: "Early riser, keeps her word, laughs easily once the day is done.",
    matchedOn: ["Who you are", "What you care about", "How you live"],
  },
];

export const BIG_FIVE_LABELS: { key: keyof BigFive; label: string }[] = [
  { key: "openness", label: "Openness" },
  { key: "conscientiousness", label: "Conscientiousness" },
  { key: "extraversion", label: "Extraversion" },
  { key: "agreeableness", label: "Agreeableness" },
  { key: "neuroticism", label: "Steadiness" },
];
