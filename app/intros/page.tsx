"use client";

import { useState } from "react";
import Link from "next/link";
import IntroCard from "@/components/IntroCard";
import { SAMPLE_INTROS } from "@/lib/intros";

export default function IntrosPage() {
  // Accept/pass as mutual opt-in is the prototype default — swappable, not settled.
  const [mutualOptIn, setMutualOptIn] = useState(true);

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <h1 className="font-serif text-2xl font-bold leading-tight">Your first introductions</h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          A few, not a flood — so each one matters. These are sample intros
          for the v0 prototype (fictional demo people). In the real app they
          appear only after your gate opens, when all five orbs are sufficient.
        </p>
      </section>

      <section className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-3">
        <div>
          <p className="text-sm font-semibold">Mutual opt-in</p>
          <p className="text-xs text-neutral-500">Prototype default — swappable, not settled.</p>
        </div>
        <button
          onClick={() => setMutualOptIn((v) => !v)}
          aria-pressed={mutualOptIn}
          className={`relative h-6 w-11 rounded-full transition-colors ${mutualOptIn ? "bg-emerald-600" : "bg-neutral-300"}`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              mutualOptIn ? "left-5" : "left-0.5"
            }`}
          />
        </button>
      </section>

      <div className="space-y-4">
        {SAMPLE_INTROS.map((intro) => (
          <IntroCard key={intro.id} intro={intro} mutualOptIn={mutualOptIn} />
        ))}
      </div>

      <p className="text-center text-xs leading-relaxed text-neutral-400">
        No photos, no income, no wealth on any card — matching is on the five
        orbs only. <Link href="/mirror" className="underline underline-offset-2">Back to the Mirror →</Link>
      </p>
    </div>
  );
}
