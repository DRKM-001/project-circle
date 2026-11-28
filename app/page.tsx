import Link from "next/link";
import AvatarFigure from "@/components/AvatarFigure";
import { ORBS } from "@/lib/orbs";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="space-y-3 pt-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">You&apos;ve arrived</p>
        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-cream">
          Hello, welcome to the circle.
        </h1>
        <p className="text-[15px] leading-relaxed text-sand">
          Let&apos;s start building your circle — but first, we must build{" "}
          <span className="font-semibold text-cream">YOU</span>. The Mirror
          walks with you, learns the core of who you really are, and
          introduces you to a few people, not a flood. A few, so each one
          matters.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-card p-4">
        <AvatarFigure traits={[]} />
        <p className="mt-2 text-center text-xs leading-relaxed text-sand">
          No photo, by design. Your avatar is built from your story as the
          Mirror learns you — it starts blank, and earns its details.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-room p-4">
        <h2 className="text-sm font-semibold text-ember">The same floor, for everyone</h2>
        <p className="mt-1 text-sm leading-relaxed text-cream/85">
          We match only on the core fundamentals of what makes a person — the
          five orbs below. No income, no wealth, no lavish lifestyle in the
          mix. Security means reliability, consistency and care — never a
          paycheque. Everyone stands on the same floor here, and that&apos;s
          the point.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-sand">Your five orbs</h2>
        <ol className="space-y-2">
          {ORBS.map((orb) => (
            <li key={orb.id} className="flex gap-3 rounded-xl border border-line bg-card p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ember text-xs font-bold text-night">
                {orb.number}
              </span>
              <span>
                <span className="block text-sm font-semibold text-cream">{orb.name}</span>
                <span className="block text-sm text-sand">{orb.short}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="text-xs leading-relaxed text-sand">
          Each orb needs one real story — a moment, not adjectives. When all
          five are full, the gate opens. The gate isn&apos;t blocking you;
          it&apos;s protecting the intro.
        </p>
      </section>

      <section className="space-y-2">
        <Link
          href="/mirror"
          className="block rounded-full bg-ember px-5 py-3 text-center text-sm font-semibold text-night hover:bg-emberdeep"
        >
          Step inside — meet the Mirror →
        </Link>
        <Link
          href="/intros"
          className="block rounded-full border border-line bg-card px-5 py-3 text-center text-sm font-semibold text-cream hover:bg-room"
        >
          See a sample intro card
        </Link>
        <Link
          href="/auth"
          className="block text-center text-sm text-sand underline underline-offset-2"
        >
          Sign in — phone or email, no password
        </Link>
      </section>

      <section className="rounded-2xl border border-line bg-card p-4 text-sm leading-relaxed text-sand">
        <h2 className="font-semibold text-cream">How v0 works</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>You arrive. The Mirror asks why you&apos;re here — then starts writing your story, basics first.</li>
          <li>Talk with the Mirror, orb by orb. It tells you what it heard back — you say yes, that&apos;s me.</li>
          <li>An orb counts when the Mirror can paraphrase it and name one thing it would match on.</li>
          <li>All five full → the gate opens → 2–3 introductions, not a flood.</li>
          <li>Accept or pass on an intro (mutual opt-in — the prototype default, swappable).</li>
        </ol>
      </section>
    </div>
  );
}
