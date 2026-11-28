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
    <article className="rounded-2xl border border-line bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-serif text-3xl font-bold text-cream">{intro.firstName}</h3>
        <span className="rounded-full bg-room px-3 py-1 text-xs font-bold text-ember ring-1 ring-line">{intro.mbti}</span>
      </div>

      <div className="mt-5">
        <BigFiveRings bigFive={intro.bigFive} />
      </div>

      <div className="mt-5 space-y-4 text-[15px] leading-relaxed">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-sand">Why you&apos;d vibe</h4>
          <p className="mt-1 text-cream/90">{intro.whyYouWouldVibe}</p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-sand">Shared context</h4>
          <p className="mt-1 text-cream/90">{intro.sharedContext}</p>
        </div>
        <p className="text-xs text-sand">Matched on: {intro.matchedOn.join(" · ")}</p>
      </div>

      {inCircle ? (
        <p className="mt-5 rounded-full bg-room px-4 py-3 text-center text-base font-semibold text-ember ring-1 ring-ember/50">
          In your Circle — they stay.
        </p>
      ) : showWelcome && onWelcome ? (
        <button
          onClick={onWelcome}
          className="mt-5 w-full rounded-full bg-ember px-4 py-3 text-base font-semibold text-night hover:bg-emberdeep"
        >
          Welcome {intro.firstName} into your Circle →
        </button>
      ) : null}
    </article>
  );
}
