// Strategic questions — the Mirror's primary way of learning a person.
// Open-ended interview prompts ("tell me about a real decision…") put all
// the work on the user, and most people won't write an essay. So the seer
// does the work instead: he forms a hypothesis, asks a sharp question, the
// user taps the side that's them, and the seer locks the piece and teaches
// something real about it. Hypothesis → targeted question → confirm →
// validate + knowledge → puzzle piece locked. The seer thinks 5 steps
// ahead; each question is one puzzle piece, never a fishing expedition.
//
// Every pole has its own trait, knowledge paragraph, and story line. The
// knowledge is written to be true and specific about the trait itself —
// never generic fluff, never a fact invented about the user beyond the
// piece they just confirmed. No income, wealth, or lifestyle anywhere.

import type { OrbId } from "./orbs";

export interface QuestionPole {
  /** Label on the tap button. */
  label: string;
  /** The trait this side of the question tests. */
  trait: string;
  /** Spectrum axis this question measures (one axis per question). */
  axis: string;
  /** Low end of the axis (this pole's side), in plain words. */
  axisLow: string;
  /** High end of the axis (the other pole's side), in plain words. */
  axisHigh: string;
  /**
   * Where this pole sits on its axis, 0-100. 0 = fully the low end,
   * 100 = fully the high end. A pole is a lean, not a bucket: two users
   * who tap the same side can still sit at different degrees, and two
   * users with the same "type" have different spectrums because the
   * combination of their degrees across axes is unique to them.
   */
  degree: number;
  /** What the seer says on confirm: why this trait is a strength, what it means. */
  knowledge: string;
  /** The story line this confirmed piece writes. */
  storyLine: string;
}

export interface StrategicQuestion {
  id: string;
  orbId: OrbId;
  /** The seer's hypothesis, said out loud so the user can check it. */
  hypothesis: string;
  /** The targeted question itself. */
  question: string;
  poleA: QuestionPole;
  poleB: QuestionPole;
}

export interface ConfirmedPiece {
  questionId: string;
  poleId: "A" | "B";
  trait: string;
  storyLine: string;
  knowledge: string;
  /** Spectrum axis this piece sits on, and where on it (0-100). */
  axis: string;
  axisLow: string;
  axisHigh: string;
  degree: number;
}

export const QUESTIONS: StrategicQuestion[] = [
  // ---- Orb 1: Who you are ----
  {
    id: "energy",
    orbId: "who-you-are",
    hypothesis: "My guess: you recharge alone — a quiet evening does more for you than a crowded room.",
    question: "Would you say you value quiet time more than large social gatherings?",
    poleA: {
      label: "Quiet time, mostly",
      axis: "energy",
      axisLow: "Quiet",
      axisHigh: "Social",
      degree: 22,
      trait: "Introversion",
      knowledge:
        "That's a strength, not a limit. You go deep with a few people instead of wide with many — and when you give someone your attention, it's real.",
      storyLine: "You recharge in quiet — a calm evening does more for you than a crowded room.",
    },
    poleB: {
      label: "Big gatherings, mostly",
      axis: "energy",
      axisLow: "Quiet",
      axisHigh: "Social",
      degree: 78,
      trait: "Extroversion",
      knowledge:
        "You get energy from people — a full room charges you. You make rooms feel alive, and the right people will love that about you.",
      storyLine: "You recharge around people — a lively room charges you up.",
    },
  },
  {
    id: "head-or-heart",
    orbId: "who-you-are",
    hypothesis: "My guess: when it matters, you think it through first — logic before feelings.",
    question: "When you have a big decision to make, do you trust your head or your heart more?",
    poleA: {
      label: "My head — logic first",
      axis: "decision-head",
      axisLow: "Head-led",
      axisHigh: "Heart-led",
      degree: 28,
      trait: "Clear-headed",
      knowledge:
        "Steady. You weigh things before you commit, so when you move, you mean it. People lean on that when things get messy.",
      storyLine: "You decide with your head first — you weigh things before you commit.",
    },
    poleB: {
      label: "My heart — what feels right",
      axis: "decision-head",
      axisLow: "Head-led",
      axisHigh: "Heart-led",
      degree: 72,
      trait: "Heart-led",
      knowledge:
        "Brave. You know what you want before you can explain why — and that instinct is usually right.",
      storyLine: "You decide with your heart first — you know what feels right before you can explain why.",
    },
  },
  {
    id: "decide-fast-or-slow",
    orbId: "who-you-are",
    hypothesis: "My guess: you decide fast and adjust as you go, rather than sitting on it.",
    question: "Do you decide fast and adjust later, or sit with it until you're sure?",
    poleA: {
      label: "Fast, then adjust",
      axis: "decision-pace",
      axisLow: "Fast to decide",
      axisHigh: "Slow to decide",
      degree: 32,
      trait: "Decisive",
      knowledge:
        "You move. A call you can fix beats a perfect plan you never start — and people feel that momentum.",
      storyLine: "You decide fast and adjust as you go — you'd rather move than sit in indecision.",
    },
    poleB: {
      label: "Slow, until I'm sure",
      axis: "decision-pace",
      axisLow: "Fast to decide",
      axisHigh: "Slow to decide",
      degree: 68,
      trait: "Deliberate",
      knowledge:
        "You don't rush, and that's rare. When you move, you move with conviction, and people can rely on it.",
      storyLine: "You sit with a decision until you're sure — when you move, you mean it.",
    },
  },
  {
    id: "gut-or-steps",
    orbId: "who-you-are",
    hypothesis: "My guess: you trust your gut — you know before you can explain how you know.",
    question: "Do you usually trust your gut, or work things out step by step?",
    poleA: {
      label: "Trust my gut",
      axis: "intuition",
      axisLow: "Gut instinct",
      axisHigh: "Step by step",
      degree: 25,
      trait: "Intuitive",
      knowledge:
        "Your gut is pattern recognition — years of living, read fast. It saves you from bad deals and bad dates.",
      storyLine: "You trust your gut — you see the shape of a situation before you can explain it.",
    },
    poleB: {
      label: "Step by step",
      axis: "intuition",
      axisLow: "Gut instinct",
      axisHigh: "Step by step",
      degree: 75,
      trait: "Grounded",
      knowledge:
        "Hard to fool, including by yourself. You check the pieces, so people trust how you got there.",
      storyLine: "You work things out step by step — you check the pieces before you trust the picture.",
    },
  },

  // ---- Orb 2: How you connect ----
  {
    id: "few-deep-or-wide",
    orbId: "how-you-connect",
    hypothesis: "My guess: you'd rather have a few deep friendships than a wide circle.",
    question: "Do you prefer a few deep friendships, or a wide circle of people?",
    poleA: {
      label: "A few, deep",
      axis: "connection-breadth",
      axisLow: "Few, deep",
      axisHigh: "Wide circle",
      degree: 20,
      trait: "Depth-first",
      knowledge:
        "You don't collect friends, you keep them. The people you let in get the real you — and that kind of closeness lasts.",
      storyLine: "You'd rather have a few deep friendships than a wide circle — you keep people properly, not slightly.",
    },
    poleB: {
      label: "A wide circle",
      axis: "connection-breadth",
      axisLow: "Few, deep",
      axisHigh: "Wide circle",
      degree: 80,
      trait: "People-wide",
      knowledge:
        "You make rooms warmer and connect people to each other. Just keep a few close ones inside the wide circle too.",
      storyLine: "You love a wide circle — you make rooms warmer and connect people to each other.",
    },
  },
  {
    id: "say-it-or-notice",
    orbId: "how-you-connect",
    hypothesis: "My guess: when you need something, you say it out loud.",
    question: "When you need something from someone, do you say it out loud — or expect them to notice?",
    poleA: {
      label: "I say it",
      axis: "expressiveness",
      axisLow: "Say it out loud",
      axisHigh: "Hope they notice",
      degree: 30,
      trait: "Direct",
      knowledge:
        "Nobody has to guess with you. Saying what you need is generous — it gives the other person a clear chance to show up.",
      storyLine: "When you need something, you say it out loud — nobody has to guess with you.",
    },
    poleB: {
      label: "I hope they notice",
      axis: "expressiveness",
      axisLow: "Say it out loud",
      axisHigh: "Hope they notice",
      degree: 70,
      trait: "Attentive",
      knowledge:
        "You notice what others need without being asked. The right person will learn to read you the same way — one honest conversation teaches them.",
      storyLine: "You notice what others need without being asked — and you hope someone notices you the same way.",
    },
  },
  {
    id: "conflict-now-or-space",
    orbId: "how-you-connect",
    hypothesis: "My guess: when there's a conflict, you want to talk it out right away.",
    question: "When there's a conflict, do you want to talk it out right away — or take space first?",
    poleA: {
      label: "Talk it out now",
      axis: "conflict",
      axisLow: "Talk it out now",
      axisHigh: "Space first",
      degree: 34,
      trait: "Straight to it",
      knowledge:
        "You don't let things rot. A problem talked about today stays small — and the air stays clear.",
      storyLine: "When there's a conflict, you talk it out right away — you don't let things rot.",
    },
    poleB: {
      label: "Space first",
      axis: "conflict",
      axisLow: "Talk it out now",
      axisHigh: "Space first",
      degree: 66,
      trait: "Cool-off",
      knowledge:
        "That's wisdom, not avoidance. You cool down so the next thing you say is the true thing.",
      storyLine: "When there's a conflict, you take space first — so the next thing you say is the true thing.",
    },
  },
  {
    id: "togetherness-or-room",
    orbId: "how-you-connect",
    hypothesis: "My guess: in a relationship, you want a lot of togetherness.",
    question: "In a relationship, do you want a lot of togetherness — or plenty of breathing room?",
    poleA: {
      label: "Lots of togetherness",
      axis: "closeness",
      axisLow: "Togetherness",
      axisHigh: "Breathing room",
      degree: 26,
      trait: "Close",
      knowledge:
        "You love fully — the ordinary shared days are where you feel most connected. That's what makes it feel like home.",
      storyLine: "You want a lot of togetherness — the ordinary shared days are where you feel most connected.",
    },
    poleB: {
      label: "Breathing room",
      axis: "closeness",
      axisLow: "Togetherness",
      axisHigh: "Breathing room",
      degree: 74,
      trait: "Independent",
      knowledge:
        "You love without clinging. When you choose to be with someone, it's a real choice — and the right person will read your space as respect.",
      storyLine: "You want breathing room — you keep your own life, so being together is a real choice.",
    },
  },

  // ---- Orb 3: What you care about ----
  {
    id: "loyalty-or-honesty",
    orbId: "what-you-care-about",
    hypothesis: "My guess: when loyalty and honesty clash, loyalty wins for you.",
    question: "What matters more to you: loyalty to people, even when it's hard — or honesty, even when it stings?",
    poleA: {
      label: "Loyalty",
      axis: "values",
      axisLow: "Loyalty",
      axisHigh: "Honesty",
      degree: 29,
      trait: "Loyal",
      knowledge:
        "You stay when it's hard. That loyalty is rare, and the people who've earned it know exactly what it's worth.",
      storyLine: "Loyalty comes first for you — you stay and show up when things get hard.",
    },
    poleB: {
      label: "Honesty",
      axis: "values",
      axisLow: "Loyalty",
      axisHigh: "Honesty",
      degree: 71,
      trait: "Honest",
      knowledge:
        "People always know where they stand with you. A hard truth beats a comfortable lie — that safety is worth more than comfort.",
      storyLine: "Honesty comes first for you — you'd rather hear a hard truth than a comfortable lie.",
    },
  },
  {
    id: "ambition-or-content",
    orbId: "what-you-care-about",
    hypothesis: "My guess: you're driven to build something bigger, not settle for a simple life.",
    question: "Are you driven to build something bigger — or is a good, simple life enough?",
    poleA: {
      label: "Build something bigger",
      axis: "ambition",
      axisLow: "Build bigger",
      axisHigh: "Simple life",
      degree: 31,
      trait: "Ambitious",
      knowledge:
        "You're not chasing status — you're chasing making something real. Find someone who loves the climb, not just the top.",
      storyLine: "You're driven to build something bigger — you want your life to add up to more than comfort.",
    },
    poleB: {
      label: "A good simple life",
      axis: "ambition",
      axisLow: "Build bigger",
      axisHigh: "Simple life",
      degree: 69,
      trait: "Content",
      knowledge:
        "You've figured out what enough looks like. In a world that never stops selling you more, that's wisdom.",
      storyLine: "A good simple life is enough for you — you know what enough looks like.",
    },
  },
  {
    id: "forgive-or-make-right",
    orbId: "what-you-care-about",
    hypothesis: "My guess: when someone wrongs you, you lean toward forgiving and moving on.",
    question: "When someone wrongs you, do you lean toward forgiving them — or making it right?",
    poleA: {
      label: "Forgive and move on",
      axis: "repair",
      axisLow: "Forgive",
      axisHigh: "Make it right",
      degree: 23,
      trait: "Forgiving",
      knowledge:
        "You don't carry grudges — your peace is worth more than being right. That lightness lets you start fresh.",
      storyLine: "You lean toward forgiving and moving on — your peace is worth more than being right.",
    },
    poleB: {
      label: "Make it right",
      axis: "repair",
      axisLow: "Forgive",
      axisHigh: "Make it right",
      degree: 77,
      trait: "Fair-minded",
      knowledge:
        "You hold a standard, not a grudge. When someone makes it right, you let it go completely — the balance is restored.",
      storyLine: "You lean toward making it right — when the balance is restored, you let it go completely.",
    },
  },
  {
    id: "grow-or-protect",
    orbId: "what-you-care-about",
    hypothesis: "My guess: you'd rather keep growing and changing than protect what you've built.",
    question: "Would you rather keep growing and changing — or protect what you've already built?",
    poleA: {
      label: "Keep growing",
      axis: "growth",
      axisLow: "Keep growing",
      axisHigh: "Protect what's built",
      degree: 27,
      trait: "Growth-minded",
      knowledge:
        "You never really arrive — and that's the point. The people who love you get to grow alongside you.",
      storyLine: "You'd rather keep growing and changing — you're always becoming a slightly better version of yourself.",
    },
    poleB: {
      label: "Protect what's built",
      axis: "growth",
      axisLow: "Keep growing",
      axisHigh: "Protect what's built",
      degree: 73,
      trait: "Steady",
      knowledge:
        "Building something good is only half the job — you keep it. Someone who tends what they have is worth more than someone always chasing the next thing.",
      storyLine: "You'd rather protect what you've built — you tend what you have instead of chasing the next thing.",
    },
  },

  // ---- Orb 4: How you live ----
  {
    id: "plan-or-nothing",
    orbId: "how-you-live",
    hypothesis: "My guess: a perfect weekend has a plan — you like knowing what's happening.",
    question: "A perfect weekend: a plan, or nothing planned at all?",
    poleA: {
      label: "A plan",
      axis: "weekend",
      axisLow: "A plan",
      axisHigh: "Nothing planned",
      degree: 30,
      trait: "Planned",
      knowledge:
        "A plan is how good weekends actually happen. Everyone else is glad someone made the call.",
      storyLine: "A perfect weekend has a plan for you — that's how good days actually happen.",
    },
    poleB: {
      label: "Nothing planned",
      axis: "weekend",
      axisLow: "A plan",
      axisHigh: "Nothing planned",
      degree: 70,
      trait: "Spontaneous",
      knowledge:
        "A free weekend isn't empty to you — it's open. The best things happen in the open space.",
      storyLine: "A perfect weekend has nothing planned for you — the best things happen in the open space.",
    },
  },
  {
    id: "morning-or-night",
    orbId: "how-you-live",
    hypothesis: "My guess: you come alive in the morning — early hours are your best hours.",
    question: "When do you feel most alive — mornings, or late at night?",
    poleA: {
      label: "Mornings",
      axis: "day-rhythm",
      axisLow: "Mornings",
      axisHigh: "Late nights",
      degree: 24,
      trait: "Early riser",
      knowledge:
        "You get the world before it gets loud. The people who share a morning with you get the best version of you.",
      storyLine: "You come alive in the morning — the early hours are your best hours.",
    },
    poleB: {
      label: "Late at night",
      axis: "day-rhythm",
      axisLow: "Mornings",
      axisHigh: "Late nights",
      degree: 76,
      trait: "Night owl",
      knowledge:
        "Late at night is when you think clearly and feel most like yourself. The people who stay up with you get the real conversations.",
      storyLine: "You come alive late at night — that's when you think clearly and feel most like yourself.",
    },
  },
  {
    id: "quick-or-dry-humour",
    orbId: "how-you-live",
    hypothesis: "My guess: you laugh easily — quick jokes land with you.",
    question: "What makes you laugh — quick jokes, or something dry and unexpected?",
    poleA: {
      label: "Quick jokes",
      axis: "humour",
      axisLow: "Quick jokes",
      axisHigh: "Dry humour",
      degree: 35,
      trait: "Quick wit",
      knowledge:
        "You keep a room light. Humour like that is how you make people feel at ease — and ease is the start of everything.",
      storyLine: "You laugh easily — quick jokes land with you, and you make ordinary moments funnier.",
    },
    poleB: {
      label: "Dry and unexpected",
      axis: "humour",
      axisLow: "Quick jokes",
      axisHigh: "Dry humour",
      degree: 65,
      trait: "Dry humour",
      knowledge:
        "You don't laugh at everything, so it means more when you do. The people who get your humour feel like insiders.",
      storyLine: "You laugh at the dry and unexpected — you don't laugh at everything, so it means more when you do.",
    },
  },
  {
    id: "recharge-alone-or-people",
    orbId: "how-you-live",
    hypothesis: "My guess: after a hard week, you recharge alone.",
    question: "After a hard week, do you recharge alone — or with people?",
    poleA: {
      label: "Alone",
      axis: "recharge",
      axisLow: "Recharge alone",
      axisHigh: "Recharge with people",
      degree: 28,
      trait: "Solo recharge",
      knowledge:
        "That's refuelling, not withdrawing. You come back from quiet more present, not less.",
      storyLine: "After a hard week, you recharge alone — the quiet puts back what the week took out.",
    },
    poleB: {
      label: "With people",
      axis: "recharge",
      axisLow: "Recharge alone",
      axisHigh: "Recharge with people",
      degree: 72,
      trait: "Social recharge",
      knowledge:
        "Your energy comes from connection. You don't hide when things are hard — you reach for the people who make it better.",
      storyLine: "After a hard week, you recharge with people — being with your people is what makes it lighter.",
    },
  },

  // ---- Orb 5: What you're looking for ----
  {
    id: "meet-soon-or-slow",
    orbId: "what-you-are-looking-for",
    hypothesis: "My guess: you want to meet in person soon, not message forever.",
    question: "Do you want to meet in person soon — or take it slow over messages first?",
    poleA: {
      label: "Meet soon",
      axis: "meeting-pace",
      axisLow: "Meet soon",
      axisHigh: "Slow first",
      degree: 32,
      trait: "Ready to meet",
      knowledge:
        "Honest. Ten minutes of coffee tells you more than ten days of texting — and the right person will be relieved.",
      storyLine: "You want to meet in person soon — ten minutes of coffee tells you more than ten days of texting.",
    },
    poleB: {
      label: "Slow, messages first",
      axis: "meeting-pace",
      axisLow: "Meet soon",
      axisHigh: "Slow first",
      degree: 68,
      trait: "Slow and sure",
      knowledge:
        "Smart. A few real conversations first means the first meeting already has something behind it.",
      storyLine: "You want to take it slow over messages first — a few real conversations before the first meeting.",
    },
  },
  {
    id: "settle-or-see",
    orbId: "what-you-are-looking-for",
    hypothesis: "My guess: you're here to settle down with someone real.",
    question: "Are you here to settle down — or to see where things go?",
    poleA: {
      label: "Settle down",
      axis: "intent",
      axisLow: "Settle down",
      axisHigh: "See where it goes",
      degree: 21,
      trait: "Serious intent",
      knowledge:
        "Settling down isn't settling — it's choosing. They never have to wonder what you're doing here. You said so.",
      storyLine: "You're here to settle down with someone real — you know what you want and you said so.",
    },
    poleB: {
      label: "See where it goes",
      axis: "intent",
      axisLow: "Settle down",
      axisHigh: "See where it goes",
      degree: 79,
      trait: "Open-ended",
      knowledge:
        "Honest too. The best relationships often start with no pressure — it grows because it's good, not because it was planned.",
      storyLine: "You're here to see where things go — open, curious, and not forcing a label before it's real.",
    },
  },
  {
    id: "one-at-a-time-or-few",
    orbId: "what-you-are-looking-for",
    hypothesis: "My guess: you'd rather be introduced to one person at a time.",
    question: "Would you rather be introduced to one person at a time — or a few to choose from?",
    poleA: {
      label: "One at a time",
      axis: "intro-pace",
      axisLow: "One at a time",
      axisHigh: "A few to choose from",
      degree: 29,
      trait: "Focused",
      knowledge:
        "One person, your real attention. That's exactly how this is built — a few intros, properly made, not a flood.",
      storyLine: "You'd rather be introduced to one person at a time — real attention, not a list of options.",
    },
    poleB: {
      label: "A few to choose from",
      axis: "intro-pace",
      axisLow: "One at a time",
      axisHigh: "A few to choose from",
      degree: 71,
      trait: "Options",
      knowledge:
        "Practical, not shallow. Keep the number small: a few good intros, not a feed. Choosing, not scrolling.",
      storyLine: "You'd rather be introduced to a few to choose from — you trust yourself to recognise the right one.",
    },
  },
  {
    id: "looks-matter",
    orbId: "what-you-are-looking-for",
    hypothesis: "My guess: physical preferences matter to you — and you're willing to say so plainly.",
    question: "Do physical preferences matter a lot to you, a little — or not much at all?",
    poleA: {
      label: "They matter — I'll say them plainly",
      axis: "attraction",
      axisLow: "Looks matter",
      axisHigh: "Person first",
      degree: 33,
      trait: "Clear about attraction",
      knowledge:
        "Saying it plainly, in words, is honest. No photo here — it's about knowing yourself, and it saves everyone the guessing.",
      storyLine: "Physical preferences matter to you, and you're willing to say them plainly, in words.",
    },
    poleB: {
      label: "Not much — it's about who they are",
      axis: "attraction",
      axisLow: "Looks matter",
      axisHigh: "Person first",
      degree: 67,
      trait: "Person-first",
      knowledge:
        "Attraction grows for you out of knowing someone. That's the kind that doesn't fade, because it's built on something real.",
      storyLine: "Physical preferences don't matter much to you — it's about who they are.",
    },
  },
];

/** Questions for one orb, in order. */
export function questionsForOrb(orbId: OrbId): StrategicQuestion[] {
  return QUESTIONS.filter((q) => q.orbId === orbId);
}

/** Find a question by id. */
export function questionById(id: string): StrategicQuestion | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

/** The next unanswered strategic question for an orb, given its confirmed pieces. */
export function nextQuestion(orbId: OrbId, pieces: ConfirmedPiece[]): StrategicQuestion | undefined {
  const answered = new Set(pieces.map((p) => p.questionId));
  return questionsForOrb(orbId).find((q) => !answered.has(q.id));
}

/** Build a confirmed piece from a question + the pole the user tapped. */
export function confirmPiece(question: StrategicQuestion, poleId: "A" | "B"): ConfirmedPiece {
  const pole = poleId === "A" ? question.poleA : question.poleB;
  return {
    questionId: question.id,
    poleId,
    trait: pole.trait,
    storyLine: pole.storyLine,
    knowledge: pole.knowledge,
    axis: pole.axis,
    axisLow: pole.axisLow,
    axisHigh: pole.axisHigh,
    degree: pole.degree,
  };
}

/** How many confirmed pieces make an orb sufficient. */
export const PIECES_FOR_SUFFICIENT = 2;
