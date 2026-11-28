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
    <article className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Sample intro — demo data</p>
          <h3 className="mt-1 font-serif text-2xl font-bold">{intro.firstName}</h3>
          <p className="text-xs text-neutral-500">No photo, by design.</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{intro.mbti}</span>
      </div>

      <div className="mt-4">
        <BigFiveRings bigFive={intro.bigFive} />
        <p className="mt-1 text-center text-[11px] text-neutral-400">
          Big Five — MBTI is the face, this is the engine underneath.
        </p>
      </div>

      <div className="mt-4 space-y-3 text-sm leading-relaxed">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Why you&apos;d vibe</h4>
          <p className="mt-1 text-neutral-700">{intro.whyYouWouldVibe}</p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Shared context</h4>
          <p className="mt-1 text-neutral-700">{intro.sharedContext}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Conversation starter</h4>
          <p className="mt-1 text-emerald-900/90">{intro.starter}</p>
        </div>
        <p className="text-xs text-neutral-500">
          Matched on: {intro.matchedOn.join(" · ")} — core fundamentals only. No income, no wealth, no photos.
        </p>
      </div>

      {mutualOptIn ? (
        <div className="mt-4">
          {decision === "pending" ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setDecision("accepted")}
                className="rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Accept
              </button>
              <button
                onClick={() => setDecision("passed")}
                className="rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Pass
              </button>
            </div>
          ) : decision === "accepted" ? (
            <p className="rounded-full bg-emerald-50 px-4 py-2.5 text-center text-sm font-semibold text-emerald-700">
              You accepted — messaging opens only if {intro.firstName} accepts too. Mutual opt-in.
            </p>
          ) : (
            <p className="rounded-full bg-neutral-100 px-4 py-2.5 text-center text-sm font-semibold text-neutral-600">
              Passed. No message sent, no hard feelings — the trickle moves on.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 rounded-full bg-neutral-100 px-4 py-2.5 text-center text-sm text-neutral-600">
          Mutual opt-in is off in this prototype view — the Mirror simply introduced you.
        </p>
      )}
    </article>
  );
}
