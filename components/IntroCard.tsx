// Intro card — a person the seer introduced you to.
// No conversation starter, no accept/pass: those are dating-app habits
// this app exists to avoid. The person is simply introduced — and if you
// welcome them, they join your Circle and stay.
"use client";

import BigFiveRings from "./BigFiveRings";
import type { SampleIntro } from "@/lib/intros";

export default function IntroCard({
  intro,
  inCircle = false,
  showWelcome = true,
  onWelcome,
}: {
  intro: SampleIntro;
  /** True when this person is already in your Circle. */
  inCircle?: boolean;
  /** Show the "welcome into your Circle" action (false on the Circle page). */
  showWelcome?: boolean;
  onWelcome?: () => void;
}) {
  return (
    <article className="rounded-2xl border border-line bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-sand/70">Sample intro — demo data</p>
          <h3 className="mt-1 font-serif text-2xl font-bold text-cream">{intro.firstName}</h3>
          <p className="text-xs text-sand">No photo, by design.</p>
        </div>
        <span className="rounded-full bg-room px-3 py-1 text-xs font-bold text-ember ring-1 ring-line">{intro.mbti}</span>
      </div>

      <div className="mt-4">
        <BigFiveRings bigFive={intro.bigFive} />
        <p className="mt-1 text-center text-[11px] text-sand/70">
          Big Five — MBTI is the face, this is the engine underneath.
        </p>
      </div>

      <div className="mt-4 space-y-3 text-sm leading-relaxed">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-sand">Why you&apos;d vibe</h4>
          <p className="mt-1 text-cream/90">{intro.whyYouWouldVibe}</p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-sand">Shared context</h4>
          <p className="mt-1 text-cream/90">{intro.sharedContext}</p>
        </div>
        <p className="text-xs text-sand">
          Matched on: {intro.matchedOn.join(" · ")} — core fundamentals only. No income, no wealth, no photos.
        </p>
        <p className="rounded-xl bg-room px-3 py-2 text-xs leading-relaxed text-cream/85 ring-1 ring-line">
          Introduced — you&apos;ll meet when the time is right. Introduced
          isn&apos;t met yet, and nobody here goes away.
        </p>
      </div>

      {inCircle ? (
        <p className="mt-4 rounded-full bg-room px-4 py-2.5 text-center text-sm font-semibold text-ember ring-1 ring-ember/50">
          In your Circle — they stay.
        </p>
      ) : showWelcome && onWelcome ? (
        <button
          onClick={onWelcome}
          className="mt-4 w-full rounded-full bg-ember px-4 py-2.5 text-sm font-semibold text-night hover:bg-emberdeep"
        >
          Welcome {intro.firstName} into your Circle →
        </button>
      ) : null}
    </article>
  );
}
