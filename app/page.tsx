import Link from "next/link";
import AvatarFigure from "@/components/AvatarFigure";
import { ORBS } from "@/lib/orbs";

export default function Home() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">You&apos;ve arrived</p>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight text-cream">
          Hello, welcome to the circle.
        </h1>
        <p className="mt-2 text-base leading-relaxed text-sand">
          Let&apos;s build your circle — first, we build{" "}
          <span className="font-semibold text-cream">YOU</span>.
        </p>
      </section>

      <section className="mt-5 flex shrink-0 items-center gap-4">
        <div className="shrink-0">
          <AvatarFigure traits={[]} size={104} showCaption={false} />
        </div>
        <div>
          <p className="text-sm leading-relaxed text-sand">
            Blank for now. It takes shape as you&apos;re known.
          </p>
          <p className="mt-1 text-sm leading-relaxed text-cream/90">
            Same floor — the five orbs only.
          </p>
        </div>
      </section>

      <section className="mt-5 min-h-0 flex-1">
        <ol className="space-y-1">
          {ORBS.map((orb) => (
            <li key={orb.id} className="flex items-center gap-3 py-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ember text-xs font-bold text-night">
                {orb.number}
              </span>
              <span className="text-[15px] font-medium leading-tight text-cream">{orb.name}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-sand">
          No carrot — we never dangle a life you could have.{" "}
          <Link href="/foundations" className="font-semibold text-ember underline underline-offset-2">
            Foundations →
          </Link>
        </p>
      </section>

      <section className="mt-4 shrink-0 space-y-3">
        <Link
          href="/mirror"
          className="block rounded-full bg-ember px-5 py-3.5 text-center text-base font-semibold text-night hover:bg-emberdeep"
        >
          Step inside →
        </Link>
        <div className="flex items-center justify-center gap-5 text-xs text-sand">
          <Link href="/foundations" className="underline underline-offset-2">
            Foundations
          </Link>
          <Link href="/auth" className="underline underline-offset-2">
            Sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
