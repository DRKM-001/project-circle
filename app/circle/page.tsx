// Your Circle — the people the seer has introduced you to.
// Nobody goes away: once someone is welcomed in, they stay. In real life
// you don't pass on a person — you know them, and they stay in your world.
// Introduced ≠ met yet: how you interact with them is still undecided,
// so the Circle holds introductions, not meetings. One screen shell;
// the list scrolls inside its own container.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import IntroCard from "@/components/IntroCard";
import { SAMPLE_INTROS } from "@/lib/intros";
import { loadCircle } from "@/lib/circle";

export default function CirclePage() {
  const [circleIds, setCircleIds] = useState<string[] | null>(null);

  useEffect(() => {
    setCircleIds(loadCircle());
  }, []);

  if (circleIds === null) return <p className="text-sm text-sand">Loading your Circle…</p>;

  const members = SAMPLE_INTROS.filter((intro) => circleIds.includes(intro.id));

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0">
        <h1 className="font-serif text-3xl font-bold leading-tight text-cream">Your Circle</h1>
        <p className="mt-2 text-base leading-relaxed text-sand">They stay. Introduced isn&apos;t met yet.</p>
        <p className="mt-1 text-xs text-sand/70">
          {members.length === 0
            ? "Empty for now"
            : `${members.length} ${members.length === 1 ? "person" : "people"}`}
        </p>
      </section>

      {members.length === 0 ? (
        <section className="mt-5 flex min-h-0 flex-1 flex-col justify-center">
          <p className="font-serif text-xl leading-relaxed text-cream/90">
            Empty for now — and that&apos;s right.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-sand">
            The seer only brings someone in when he&apos;s sure there&apos;s a purpose.
          </p>
          <Link
            href="/mirror"
            className="mt-5 block rounded-full bg-ember px-5 py-3 text-center text-base font-semibold text-night hover:bg-emberdeep"
          >
            Back to the Mirror →
          </Link>
        </section>
      ) : (
        <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pb-2">
          {members.map((intro) => (
            <IntroCard key={intro.id} intro={intro} inCircle showWelcome={false} />
          ))}
        </div>
      )}

      <p className="mt-3 shrink-0 text-center text-xs text-sand/70">
        <Link href="/intros" className="underline underline-offset-2">
          Keep walking →
        </Link>
      </p>
    </div>
  );
}
