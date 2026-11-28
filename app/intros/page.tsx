// Intros — where a new introduction arrives, one at a time.
// The seer only brings someone in when he's confident there's a purpose
// for this one person. You don't accept or pass — you welcome them into
// your Circle, and they stay. Sample data for the v0 prototype (fictional
// demo people).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import IntroCard from "@/components/IntroCard";
import { SAMPLE_INTROS } from "@/lib/intros";
import { loadCircle, welcomeIntoCircle, isInCircle } from "@/lib/circle";

export default function IntrosPage() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [circleIds, setCircleIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const intro = SAMPLE_INTROS[index % SAMPLE_INTROS.length];
  const inCircle = isInCircle(circleIds, intro.id);

  useEffect(() => {
    setCircleIds(loadCircle());
    setLoaded(true);
  }, []);

  function welcome() {
    const next = welcomeIntoCircle(circleIds, intro.id);
    setCircleIds(next);
    router.push("/circle");
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0 space-y-1">
        <h1 className="font-serif text-2xl font-bold leading-tight text-cream">A new introduction</h1>
        <p className="text-sm leading-relaxed text-sand">
          The seer brought {intro.firstName} to you because he&apos;s
          confident there&apos;s a purpose for this one — not a list, not a
          feed, one person at a time. These are sample intros for the v0
          prototype (fictional demo people).
        </p>
        <p className="text-xs font-semibold text-ember">
          {index + 1} of {SAMPLE_INTROS.length} on the walk
        </p>
      </section>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto pb-2">
        {loaded && (
          <IntroCard
            key={intro.id}
            intro={intro}
            inCircle={inCircle}
            showWelcome={!inCircle}
            onWelcome={welcome}
          />
        )}
      </div>

      {loaded && inCircle ? (
        <Link
          href="/circle"
          className="mt-2 block w-full shrink-0 rounded-full bg-ember px-5 py-2.5 text-center text-sm font-semibold text-night hover:bg-emberdeep"
        >
          Already in your Circle — see them there →
        </Link>
      ) : null}

      <button
        onClick={() => setIndex((i) => (i + 1) % SAMPLE_INTROS.length)}
        className="mt-2 w-full shrink-0 rounded-full border border-line bg-card px-5 py-2.5 text-sm font-semibold text-cream hover:bg-room"
      >
        Keep walking — see who&apos;s next →
      </button>

      <p className="mt-2 shrink-0 text-center text-xs leading-relaxed text-sand/70">
        Nobody goes away — a person you walk past is still here when you
        come back around. No photos, no income, no wealth on any card —
        matching is on the five orbs only.{" "}
        <Link href="/circle" className="underline underline-offset-2">
          Your Circle →
        </Link>
      </p>
    </div>
  );
}
