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
      <section className="shrink-0 space-y-1">
        <h1 className="font-serif text-2xl font-bold leading-tight text-cream">Your Circle</h1>
        <p className="text-sm leading-relaxed text-sand">
          The people the seer has introduced you to — and they stay. No
          passing, no swiping anyone away. Introduced isn&apos;t met yet:
          you&apos;ll meet when the time is right.
        </p>
        <p className="text-xs font-semibold text-ember">
          {members.length === 0
            ? "Empty for now"
            : `${members.length} ${members.length === 1 ? "person" : "people"} in your Circle`}
        </p>
      </section>

      {members.length === 0 ? (
        <section className="mt-3 flex min-h-0 flex-1 flex-col justify-center rounded-2xl border border-line bg-card p-4">
          <p className="text-sm leading-relaxed text-cream/90">
            Your Circle is empty for now — and that&apos;s right. The seer
            only brings someone in when he&apos;s confident there&apos;s a
            purpose for this one person.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-sand">
            Keep building you in the Mirror. As you walk, people will
            arrive — one at a time — and each one stays.
          </p>
          <Link
            href="/mirror"
            className="mt-4 block rounded-full bg-ember px-5 py-2.5 text-center text-sm font-semibold text-night hover:bg-emberdeep"
          >
            Back to the Mirror →
          </Link>
        </section>
      ) : (
        <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto pb-2">
          {members.map((intro) => (
            <IntroCard key={intro.id} intro={intro} inCircle showWelcome={false} />
          ))}
        </div>
      )}

      <p className="mt-2 shrink-0 text-center text-xs leading-relaxed text-sand/70">
        <Link href="/intros" className="underline underline-offset-2">
          Keep walking — who&apos;s next →
        </Link>{" "}
        ·{" "}
        <Link href="/my-story" className="underline underline-offset-2">
          Back to My Story →
        </Link>
      </p>
    </div>
  );
}
