import Link from "next/link";

const PRINCIPLES: { title: string; body: string }[] = [
  {
    title: "No photos. No swiping.",
    body: "No judging on a picture. No shopping people like a feed. Personality first.",
  },
  {
    title: "Matching is not same interests.",
    body: "Two people don't click because they like the same band. The match is complementary depth — how you actually fit.",
  },
  {
    title: "No carrot on a stick.",
    body: "We never dangle a 'life you could have' to keep you here. If this ever costs anything, it stays minimal.",
  },
  {
    title: "We never charge for crumbs.",
    body: "No paywall on 'see who liked you'. Hungry people, high prices for crumbs — that's the low of dating apps. Not here.",
  },
  {
    title: "The same floor, for everyone.",
    body: "Only the five orbs. No income, no wealth, no lifestyle. Everyone stands on the same floor.",
  },
  {
    title: "People join your Circle and stay.",
    body: "No accept, no pass, no swiping anyone away. They join your Circle — introduced, not yet met — and they stay.",
  },
  {
    title: "The story has to sound like you.",
    body: "The Mirror builds your story out loud, and you have to recognise it as true. If it doesn't sound like you, it's wrong.",
  },
];

export default function FoundationsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">Foundations</p>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-cream">
          What this app stands on.
        </h1>
        <p className="mt-2 text-base leading-relaxed text-sand">Seven rules. They don&apos;t change.</p>
      </section>

      <ol className="mt-4 min-h-0 flex-1 space-y-2.5 overflow-hidden">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="flex gap-3 rounded-2xl border border-line bg-card px-3.5 py-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ember text-[11px] font-bold text-night">
              {i + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold leading-tight text-cream">{p.title}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-sand">{p.body}</span>
            </span>
          </li>
        ))}
      </ol>

      <section className="mt-4 shrink-0">
        <Link
          href="/mirror"
          className="block rounded-full bg-ember px-5 py-3.5 text-center text-base font-semibold text-night hover:bg-emberdeep"
        >
          Step inside →
        </Link>
      </section>
    </div>
  );
}
