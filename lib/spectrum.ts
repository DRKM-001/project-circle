// The spectrum — the fine tuning that makes a profile unique.
//
// A personality TYPE is a bucket. The spectrum is what makes a person
// one of one: every confirmed piece places the user at a degree (0-100)
// on one trait axis, and the combination of positions across axes is
// unique to them. Two users can land in the same type and still have
// visibly different spectrums — different degrees, different axes filled,
// different shape. If the spectrum is wrong, profiles go generic; that's
// the whole point of this file.
//
// A piece's degree is its position on its axis: 0 = fully the low end,
// 100 = fully the high end. An axis with several locked pieces averages
// them (in v0 each axis has at most one question, so the position is the
// piece's degree — the mean keeps the model honest if that changes).

import type { OrbId, OrbState } from "./orbs";

export interface SpectrumPosition {
  /** Axis id, e.g. "energy". */
  axis: string;
  /** Low end of the axis in plain words, e.g. "Quiet". */
  low: string;
  /** High end of the axis in plain words, e.g. "Social". */
  high: string;
  /** Position on the axis, 0 (fully low) to 100 (fully high). */
  position: number;
  /** How many locked pieces sit on this axis. */
  pieces: number;
}

/** All locked pieces across all orbs, grouped into spectrum positions. */
export function buildSpectrum(states: Record<OrbId, OrbState>): SpectrumPosition[] {
  const byAxis = new Map<string, { low: string; high: string; degrees: number[] }>();
  const order: OrbId[] = ["who-you-are", "how-you-connect", "what-you-care-about", "how-you-live", "what-you-are-looking-for"];
  for (const id of order) {
    for (const piece of states[id].pieces ?? []) {
      if (!piece.axis) continue; // pieces saved before the spectrum existed
      const slot = byAxis.get(piece.axis) ?? { low: piece.axisLow, high: piece.axisHigh, degrees: [] };
      slot.degrees.push(piece.degree);
      byAxis.set(piece.axis, slot);
    }
  }
  const out: SpectrumPosition[] = [];
  for (const [axis, slot] of byAxis) {
    const position = Math.round(slot.degrees.reduce((a, b) => a + b, 0) / slot.degrees.length);
    out.push({ axis, low: slot.low, high: slot.high, position, pieces: slot.degrees.length });
  }
  return out;
}

/**
 * Plain-word read of a position. Near the ends it's a strong lean,
 * near the middle it's genuinely in between — and the middle is a real
 * answer, not a failure to decide.
 */
export function spectrumWord(position: number, low: string, high: string): string {
  if (position <= 19) return `very ${low.toLowerCase()}`;
  if (position <= 39) return `leans ${low.toLowerCase()}`;
  if (position <= 59) return "in the middle";
  if (position <= 79) return `leans ${high.toLowerCase()}`;
  return `very ${high.toLowerCase()}`;
}

/** The most distinctive positions first — the shape that makes this person them. */
export function distinctiveSpectrum(positions: SpectrumPosition[]): SpectrumPosition[] {
  return [...positions].sort((a, b) => Math.abs(b.position - 50) - Math.abs(a.position - 50));
}

/** One-line summary of a spectrum, in plain words. */
export function spectrumSummary(positions: SpectrumPosition[]): string {
  if (positions.length === 0) return "Your spectrum is still blank — the Mirror hasn't placed you anywhere yet.";
  const top = distinctiveSpectrum(positions).slice(0, 3);
  return top.map((p) => spectrumWord(p.position, p.low, p.high)).join(" · ");
}
