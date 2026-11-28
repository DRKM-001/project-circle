// Avatar v1 — built, not uploaded. A symbolic SVG figure (see
// components/AvatarFigure.tsx) that starts as a bare silhouette and gains
// small detail badges as the Mirror learns real things about the user.
// Deterministic keyword mapping over the words the user has already shared
// (arrival answers + orb answers). No photo, no face likeness, no uploaded
// image — the details are earned from the story, never from a picture.
// First draft: a handful of obvious mappings only. Fuzzy by design.

export type AvatarTrait =
  | "photography"
  | "music"
  | "reading"
  | "running"
  | "cooking"
  | "travel"
  | "glasses";

export const AVATAR_TRAITS: { trait: AvatarTrait; label: string; keywords: RegExp }[] = [
  { trait: "photography", label: "Photography", keywords: /\b(photo|photograph|photography|camera|picture|shoot|shooting|portrait)\b/i },
  { trait: "music", label: "Music", keywords: /\b(music|guitar|piano|sing|singing|song|songs|concert|playlist|band)\b/i },
  { trait: "reading", label: "Reading", keywords: /\b(book|books|read|reading|novel|library|author)\b/i },
  { trait: "running", label: "Running & fitness", keywords: /\b(run|running|jog|jogging|marathon|gym|workout|fitness|lift|weights|hike|hiking)\b/i },
  { trait: "cooking", label: "Cooking", keywords: /\b(cook|cooking|bake|baking|food|chef|recipe|kitchen)\b/i },
  { trait: "travel", label: "Travel", keywords: /\b(travel|travelling|traveling|trip|trips|flight|flew|mountain|beach|road trip)\b/i },
  { trait: "glasses", label: "Glasses", keywords: /\b(glasses|spectacles)\b/i },
];

/** Traits earned so far from the given free text. Order is fixed. */
export function deriveAvatarTraits(text: string): AvatarTrait[] {
  if (!text.trim()) return [];
  return AVATAR_TRAITS.filter((t) => t.keywords.test(text)).map((t) => t.trait);
}

export function traitLabel(trait: AvatarTrait): string {
  return AVATAR_TRAITS.find((t) => t.trait === trait)?.label ?? trait;
}
