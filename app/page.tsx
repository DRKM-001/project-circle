import Link from "next/link";
import { ORBS } from "@/lib/orbs";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight">
          People date out of circles. Build yours first.
        </h1>
        <p className="text-[15px] leading-relaxed text-neutral-600">
          Project Circle is the anti-dating app. No swiping, no endless feed —
          and no photos. The Mirror talks with you, learns the core of who you
          really are, and introduces you to a few people, not a flood. A few,
          so each one matters.
        </p>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
        <h2 className="text-sm font-semibold text-emerald-800">The same floor, for everyone</h2>
        <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">
          We match only on the core fundamentals of what makes a person — the
          five orbs below. No income, no wealth, no lavish lifestyle in the
          mix. Security means reliability, consistency and care — never a
          paycheque. Everyone stands on the same floor here, and that&apos;s
          the point.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Your five orbs</h2>
        <ol className="space-y-2">
          {ORBS.map((orb) => (
            <li key={orb.id} className="flex gap-3 rounded-xl border border-neutral-200 bg-white p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                {orb.number}
              </span>
              <span>
                <span className="block text-sm font-semibold">{orb.name}</span>
                <span className="block text-sm text-neutral-500">{orb.short}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="text-xs leading-relaxed text-neutral-500">
          Each orb needs one real story — a moment, not adjectives. When all
          five are full, the gate opens. The gate isn&apos;t blocking you;
          it&apos;s protecting the intro.
        </p>
      </section>

      <section className="space-y-2">
        <Link
          href="/mirror"
          className="block rounded-full bg-emerald-600 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Start with the Mirror →
        </Link>
        <Link
          href="/intros"
          className="block rounded-full border border-neutral-300 bg-white px-5 py-3 text-center text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
        >
          See a sample intro card
        </Link>
        <Link
          href="/auth"
          className="block text-center text-sm text-neutral-500 underline underline-offset-2"
        >
          Sign in — phone or email, no password
        </Link>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm leading-relaxed text-neutral-600">
        <h2 className="font-semibold text-neutral-900">How v0 works</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Talk with the Mirror, orb by orb. It tells you what it heard back.</li>
          <li>An orb counts when the Mirror can paraphrase it and name one thing it would match on.</li>
          <li>All five full → the gate opens → 2–3 introductions, not a flood.</li>
          <li>Accept or pass on an intro (mutual opt-in — the prototype default, swappable).</li>
        </ol>
      </section>
    </div>
  );
}
