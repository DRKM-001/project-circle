"use client";

import { useState } from "react";
import BigFiveRings from "./BigFiveRings";
import type { IntroDecision, SampleIntro } from "@/lib/intros";

export default function IntroCard({
  intro,
  mutualOptIn,
}: {
  intro: SampleIntro;
  mutualOptIn: boolean;
}) {
  const [decision, setDecision] = useState<IntroDecision>("pending");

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
        <div className="rounded-xl bg-room p-3 ring-1 ring-line">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ember">Conversation starter</h4>
          <p className="mt-1 text-cream/90">{intro.starter}</p>
        </div>
        <p className="text-xs text-sand">
          Matched on: {intro.matchedOn.join(" · ")} — core fundamentals only. No income, no wealth, no photos.
        </p>
      </div>

      {mutualOptIn ? (
        <div className="mt-4">
          {decision === "pending" ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setDecision("accepted")}
                className="rounded-full bg-ember px-4 py-2.5 text-sm font-semibold text-night hover:bg-emberdeep"
              >
                Accept
              </button>
              <button
                onClick={() => setDecision("passed")}
                className="rounded-full border border-line bg-room px-4 py-2.5 text-sm font-semibold text-cream hover:bg-card"
              >
                Pass
              </button>
            </div>
          ) : decision === "accepted" ? (
            <p className="rounded-full bg-room px-4 py-2.5 text-center text-sm font-semibold text-ember ring-1 ring-line">
              You accepted — messaging opens only if {intro.firstName} accepts too. Mutual opt-in.
            </p>
          ) : (
            <p className="rounded-full bg-room px-4 py-2.5 text-center text-sm font-semibold text-sand ring-1 ring-line">
              Passed. No message sent, no hard feelings — the trickle moves on.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 rounded-full bg-room px-4 py-2.5 text-center text-sm text-sand ring-1 ring-line">
          Mutual opt-in is off in this prototype view — the Mirror simply introduced you.
        </p>
      )}
    </article>
  );
}
