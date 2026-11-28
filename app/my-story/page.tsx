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
          {open ? "The gate is open — first, meet you" : "Your story so far"}
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold leading-tight text-cream">This is you.</h1>
      </section>

      {/* Avatar + story — the picture the Mirror has built of you. */}
      <section className="mt-2 flex shrink-0 items-center gap-3 rounded-2xl border border-line bg-card p-2.5">
        <div className="shrink-0">
          <AvatarFigure traits={traits} size={72} showCaption={false} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ember">Your story so far</p>
          {topLines.length > 0 ? (
            <p className="mt-0.5 line-clamp-3 text-[13px] leading-snug text-cream/90">
              {topLines.map((l) => l.text).join(" ")}
            </p>
          ) : (
            <p className="mt-0.5 text-[13px] leading-snug text-sand">
              Your story starts in the Mirror — basics first, deeper as it learns you.
            </p>
          )}
        </div>
      </section>

      {/* Spectrum — the fine tuning. Not a type: your degrees, your shape. */}
      <section className="mt-2 shrink-0 rounded-2xl border border-line bg-card p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ember">Your spectrum</p>
        <p className="text-[11px] leading-snug text-sand">
          Not a type — your degrees. No two people sit in the same places.
        </p>
        <div className="mt-2">
          <SpectrumBars positions={spectrum} max={4} />
        </div>
      </section>

      {/* Orbs — what's locked, what's still open. */}
      <section className="mt-2 flex shrink-0 flex-wrap gap-1.5">
        {ORBS.map((orb) => {
          const st = states[orb.id];
          const pieces = st.pieces?.length ?? 0;
          return (
            <span
              key={orb.id}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                st.sufficient ? "bg-room text-ember ring-ember/50" : "bg-card text-sand ring-line"
              }`}
            >
              {orb.number}. {orb.name} {st.sufficient ? `✓ ${pieces} pieces` : "· building"}
            </span>
          );
        })}
      </section>

      {/* The journey — one person at a time, only after you've seen yourself. */}
      {open ? (
        <section className="mt-2 min-h-0 flex-1 rounded-2xl border border-ember/40 bg-room p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ember">As you walk…</p>
          <p className="mt-0.5 text-[13px] leading-snug text-cream/90">
            You&apos;ll be introduced to people one at a time — never a
            flood — and each one joins your Circle and stays.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-serif text-lg font-bold text-cream">{firstIntro.firstName}</span>
            <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-bold text-ember ring-1 ring-line">
              {firstIntro.mbti}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-sand">{firstIntro.whyYouWouldVibe}</p>
          <Link
            href="/intros"
            className="mt-2 block rounded-full bg-ember px-5 py-2.5 text-center text-sm font-semibold text-night hover:bg-emberdeep"
          >
            See {firstIntro.firstName} — welcome them into your Circle →
          </Link>
        </section>
      ) : (
        <section className="mt-2 min-h-0 flex-1 rounded-2xl border border-line bg-card p-3">
          <p className="text-sm font-semibold text-cream">
            {count} of 5 orbs sufficient — the gate opens when all five are full.
          </p>
          <p className="mt-1 text-[13px] leading-snug text-sand">
            No rush to meet people. First we finish building you — then you
            meet yourself, and only then, one at a time, the people.
          </p>
          <Link
            href="/mirror"
            className="mt-2 block rounded-full bg-ember px-5 py-2.5 text-center text-sm font-semibold text-night hover:bg-emberdeep"
          >
            Back to the Mirror →
          </Link>
        </section>
      )}

      <section className="mt-2 flex shrink-0 items-center justify-center gap-4 text-xs text-sand">
        <Link href="/mirror" className="underline underline-offset-2">
          Mirror
        </Link>
        <Link href="/foundations" className="underline underline-offset-2">
          Foundations
        </Link>
      </section>
    </div>
  );
}
