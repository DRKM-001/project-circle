// My Story — the first thing the gate opens onto. Not a list of people:
// the user meets THEMSELVES first. Their story, their avatar, their
// spectrum, their five orbs — and only then, as they walk, one person
// at a time. One screen, no scroll.
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AvatarFigure from "@/components/AvatarFigure";
import SpectrumBars from "@/components/SpectrumBars";
import { ORBS, gateOpen, sufficientCount, type OrbId, type OrbState } from "@/lib/orbs";
import { buildStoryLines, type ArrivalAnswers } from "@/lib/story";
import { buildSpectrum, distinctiveSpectrum } from "@/lib/spectrum";
import { loadArrival, loadOrbStates, avatarTraitsForProfile } from "@/lib/profile";
import { SAMPLE_INTROS } from "@/lib/intros";

export default function MyStoryPage() {
  const [states, setStates] = useState<Record<OrbId, OrbState> | null>(null);
  const [arrival, setArrival] = useState<ArrivalAnswers | null>(null);

  useEffect(() => {
    setStates(loadOrbStates());
    setArrival(loadArrival());
  }, []);

  const storyLines = useMemo(
    () => (states && arrival ? buildStoryLines(arrival, states) : []),
    [states, arrival]
  );
  const spectrum = useMemo(
    () => (states ? distinctiveSpectrum(buildSpectrum(states)) : []),
    [states]
  );
  const traits = useMemo(
    () => (states && arrival ? avatarTraitsForProfile(arrival, states) : []),
    [states, arrival]
  );

  if (!states || !arrival) return <p className="text-sm text-sand">Loading your story…</p>;

  const open = gateOpen(states);
  const count = sufficientCount(states);
  const firstIntro = SAMPLE_INTROS[0];
  const topLines = storyLines.slice(-3);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">
          {open ? "First, meet you" : "Your story so far"}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-cream">This is you.</h1>
      </section>

      {/* Avatar + story — the picture the Mirror has built of you. */}
      <section className="mt-4 flex shrink-0 items-center gap-4">
        <div className="shrink-0">
          <AvatarFigure traits={traits} size={88} showCaption={false} />
        </div>
        <div className="min-w-0">
          {topLines.length > 0 ? (
            <p className="font-serif text-lg italic leading-relaxed text-cream/95">
              {topLines.map((l) => l.text).join(" ")}
            </p>
          ) : (
            <p className="text-[15px] leading-relaxed text-sand">
              Your story starts in the Mirror.
            </p>
          )}
        </div>
      </section>

      {/* Spectrum — the fine tuning. Not a type: your degrees, your shape. */}
      <section className="mt-5 shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-sand">Your spectrum</p>
        <div className="mt-2.5">
          <SpectrumBars positions={spectrum} max={4} />
        </div>
      </section>

      {/* Orbs — what's locked, what's still open. */}
      <section className="mt-4 flex shrink-0 flex-wrap gap-1.5">
        {ORBS.map((orb) => {
          const st = states[orb.id];
          return (
            <span
              key={orb.id}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                st.sufficient ? "bg-room text-ember ring-ember/50" : "bg-card text-sand ring-line"
              }`}
            >
              {orb.name} {st.sufficient ? "✓" : ""}
            </span>
          );
        })}
      </section>

      {/* The journey — one person at a time, only after you've seen yourself. */}
      {open ? (
        <section className="mt-5 min-h-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-sand">As you walk…</p>
          <p className="mt-1.5 text-sm leading-relaxed text-sand">One at a time. They stay.</p>
          <div className="mt-3 flex items-center gap-2.5">
            <span className="font-serif text-2xl font-bold text-cream">{firstIntro.firstName}</span>
            <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-bold text-ember ring-1 ring-line">
              {firstIntro.mbti}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-sand">{firstIntro.whyYouWouldVibe}</p>
          <Link
            href="/intros"
            className="mt-4 block rounded-full bg-ember px-5 py-3 text-center text-base font-semibold text-night hover:bg-emberdeep"
          >
            See {firstIntro.firstName} →
          </Link>
        </section>
      ) : (
        <section className="mt-5 min-h-0 flex-1">
          <p className="text-base font-medium text-cream">
            {count} of 5 orbs — the gate opens when all five are full.
          </p>
          <Link
            href="/mirror"
            className="mt-4 block rounded-full bg-ember px-5 py-3 text-center text-base font-semibold text-night hover:bg-emberdeep"
          >
            Back to the Mirror →
          </Link>
        </section>
      )}
    </div>
  );
}
