// Shared profile loaders — the Mirror and My Story read the same
// localStorage keys, so the story, spectrum and avatar are always the
// same person in both places.

import { ORBS, emptyOrbStates, type OrbId, type OrbState } from "./orbs";
import { EMPTY_ARRIVAL, type ArrivalAnswers } from "./story";
import { deriveAvatarTraits } from "./avatar";

export const ORB_STORAGE_KEY = "project-circle-v0-orbs";
export const ARRIVAL_STORAGE_KEY = "project-circle-v0-arrival";

export function loadOrbStates(): Record<OrbId, OrbState> {
  try {
    const raw = localStorage.getItem(ORB_STORAGE_KEY);
    if (!raw) return emptyOrbStates();
    const parsed = JSON.parse(raw) as Record<OrbId, OrbState>;
    const base = emptyOrbStates();
    for (const orb of ORBS) {
      if (parsed[orb.id]) base[orb.id] = { ...base[orb.id], ...parsed[orb.id] };
    }
    return base;
  } catch {
    return emptyOrbStates();
  }
}

export function loadArrival(): ArrivalAnswers {
  try {
    const raw = localStorage.getItem(ARRIVAL_STORAGE_KEY);
    if (!raw) return EMPTY_ARRIVAL;
    const parsed = JSON.parse(raw) as ArrivalAnswers;
    return { ...EMPTY_ARRIVAL, ...parsed };
  } catch {
    return EMPTY_ARRIVAL;
  }
}

/** The avatar traits earned from everything the user has said so far. */
export function avatarTraitsForProfile(
  arrival: ArrivalAnswers,
  states: Record<OrbId, OrbState>
) {
  const allText = [
    arrival.why,
    arrival.lookingFor,
    arrival.experience,
    ...ORBS.flatMap((o) => [
      ...states[o.id].answers,
      ...(states[o.id].pieces ?? []).map((pc) => `${pc.trait} ${pc.storyLine}`),
    ]),
  ].join(" ");
  return deriveAvatarTraits(allText);
}
