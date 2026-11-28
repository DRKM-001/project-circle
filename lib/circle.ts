// The Circle — the people the seer has introduced you to.
// Nobody goes away: once someone is welcomed into your Circle they stay
// there. There is no pass, no skip, no "not for me" — in real life you
// don't swipe a person away. Introduced ≠ met yet: how you interact with
// them is still undecided, so the Circle only holds introductions for now.

export const CIRCLE_STORAGE_KEY = "project-circle-v0-circle";

/** The ids of the people currently in your Circle. */
export function loadCircle(): string[] {
  try {
    const raw = localStorage.getItem(CIRCLE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function saveCircle(ids: string[]): void {
  try {
    localStorage.setItem(CIRCLE_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // localStorage unavailable — the Circle just doesn't persist this time.
  }
}

/** Welcome someone into your Circle. Returns the updated Circle. */
export function welcomeIntoCircle(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids;
  const next = [...ids, id];
  saveCircle(next);
  return next;
}

export function isInCircle(ids: string[], id: string): boolean {
  return ids.includes(id);
}
