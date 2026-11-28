// Spectrum bars — labelled bars showing where the user sits on each
// trait axis. A dot marks the position; the plain-word read sits under
// it. No numbers shown to the user (degrees are the engine, not the UI).
"use client";

import { spectrumWord, type SpectrumPosition } from "@/lib/spectrum";

export default function SpectrumBars({
  positions,
  max = 5,
}: {
  positions: SpectrumPosition[];
  max?: number;
}) {
  if (positions.length === 0) {
    return (
      <p className="text-xs leading-relaxed text-sand">
        Your spectrum is still blank — answer the Mirror&apos;s questions and
        each confirmed piece will place you somewhere on it.
      </p>
    );
  }
  return (
    <div className="space-y-2.5">
      {positions.slice(0, max).map((p) => (
        <div key={p.axis}>
          <div className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="font-semibold text-cream/90">{p.low}</span>
            <span className="font-semibold text-ember">{spectrumWord(p.position, p.low, p.high)}</span>
            <span className="font-semibold text-cream/90">{p.high}</span>
          </div>
          <div className="relative mt-1 h-1.5 rounded-full bg-line">
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember ring-2 ring-night"
              style={{ left: `${p.position}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
