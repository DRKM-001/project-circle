import Link from "next/link";

const PRINCIPLES: { title: string; body: string }[] = [
  {
    title: "No photos. No swiping.",
    body: "You don't get judged on a picture, and you don't shop people like a feed. Personality first — that's the whole point.",
  },
  {
    title: "Matching is not same interests.",
    body: "Real life doesn't work that way. Two people don't click because they both like the same band. The match is complementary depth — how you actually fit together.",
  },
  {
    title: "No carrot on a stick.",
    body: "We never dangle a 'life you could have' to keep you here, and we never make you hungry just to sell you the answer. If this ever costs anything, it stays minimal.",
  },
  {
    title: "We never charge for crumbs.",
    body: "No paywall on 'see who liked you this week'. Making people hungry, then charging a high price for crumbs — that's the low of dating apps. Not here.",
  },
  {
    title: "The same floor, for everyone.",
    body: "Matching is only on the core fundamentals — the five orbs. No income, no wealth, no lavish lifestyle in the mix. Everyone stands on the same floor.",
  },
  {
    title: "People join your Circle and stay.",
    body: "No accept, no pass, no swiping anyone away. When the seer introduces you to someone, they join your Circle — introduced, not yet met — and they don't disappear. In real life you don't pass on a person.",
  },
  {
    title: "The story has to sound like you.",
    body: "The Mirror builds your story with you, out loud, and you have to recognise it as true. If it doesn't sound like you, it's wrong — and we fix it.",
  },
];

export default function FoundationsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <section className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">Foundations</p>
        <h1 className="mt-1 font-serif text-2xl font-bold leading-tight text-cream">
          What this app stands on.
        </h1>
        <p className="mt-1 text-sm leading-snug text-sand">
          Seven rules. They don&apos;t change when the app grows — they&apos;re
          the reason it exists.
        </p>
      </section>

      <ol className="mt-3 min-h-0 flex-1 space-y-2 overflow-hidden">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="flex gap-3 rounded-xl border border-line bg-card px-3 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ember text-[11px] font-bold text-night">
              {i + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-tight text-cream">{p.title}</span>
              <span className="block text-xs leading-snug text-sand">{p.body}</span>
            </span>
          </li>
        ))}
      </ol>

      <section className="mt-3 shrink-0">
        <Link
          href="/mirror"
          className="block rounded-full bg-ember px-5 py-3 text-center text-sm font-semibold text-night hover:bg-emberdeep"
        >
          Step inside — meet the Mirror →
        </Link>
        <Link href="/" className="mt-2 block text-center text-xs text-sand underline underline-offset-2">
          Back to the arrival
        </Link>
      </section>
    </div>
  );
}
