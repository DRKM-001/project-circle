import Link from "next/link";
import AvatarFigure from "@/components/AvatarFigure";
import { ORBS } from "@/lib/orbs";

export default function Home() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">You&apos;ve arrived</p>
        <h1 className="mt-1 font-serif text-2xl font-bold leading-tight tracking-tight text-cream">
          Hello, welcome to the circle.
        </h1>
        <p className="mt-1 text-sm leading-snug text-sand">
          Let&apos;s start building your circle — but first, we must build{" "}
          <span className="font-semibold text-cream">YOU</span>. The Mirror
          walks with you — first you meet yourself, then people, one at a time.
        </p>
      </section>

      <section className="mt-3 flex shrink-0 items-center gap-4 rounded-2xl border border-line bg-card p-3">
        <div className="shrink-0">
          <AvatarFigure traits={[]} size={96} showCaption={false} />
        </div>
        <p className="text-xs leading-relaxed text-sand">
          No photo, by design. Your avatar is a blank wireframe — it earns
          its details from your story as the Mirror learns you.{" "}
          <span className="font-semibold text-cream">
            Same floor, everyone: matching on the five orbs only. No income,
            no wealth, no lifestyle flex.
          </span>
        </p>
      </section>

      <section className="mt-3 min-h-0 flex-1">
        <h2 className="text-[11px] font-semibold uppercase tracking-wide text-sand">Your five orbs</h2>
        <ol className="mt-1.5 space-y-1.5">
          {ORBS.map((orb) => (
            <li key={orb.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-card px-3 py-1.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ember text-[11px] font-bold text-night">
                {orb.number}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-tight text-cream">{orb.name}</span>
                <span className="block truncate text-xs leading-tight text-sand">{orb.short}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-1.5 text-[11px] leading-relaxed text-sand">
          One real story per orb — a moment, not adjectives. All five full →
          the gate opens → you meet yourself first, then people one at a time. No carrot: we never dangle a life you
          could have, and we never charge to see who liked you.{" "}
          <Link href="/foundations" className="font-semibold text-ember underline underline-offset-2">
            Read the Foundations →
          </Link>
        </p>
      </section>

      <section className="mt-3 shrink-0 space-y-2">
        <Link
          href="/mirror"
          className="block rounded-full bg-ember px-5 py-3 text-center text-sm font-semibold text-night hover:bg-emberdeep"
        >
          Step inside — meet the Mirror →
        </Link>
        <div className="flex items-center justify-center gap-4 text-xs text-sand">
          <Link href="/foundations" className="underline underline-offset-2">
            Foundations
          </Link>
          <Link href="/intros" className="underline underline-offset-2">
            Sample intro card
          </Link>
          <Link href="/auth" className="underline underline-offset-2">
            Sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
