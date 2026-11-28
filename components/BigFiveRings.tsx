// Big Five rings — five small progress rings, one per trait.
// Neuroticism is shown as "Steadiness" (100 - neuroticism).
import { BIG_FIVE_LABELS, type BigFive } from "@/lib/intros";

function Ring({ value, label }: { value: number; label: string }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  const shown = label === "Steadiness" ? 100 - value : value;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="44" height="44" viewBox="0 0 44 44" role="img" aria-label={`${label}: ${shown} out of 100`}>
        <circle cx="22" cy="22" r={r} fill="none" stroke="#e7e5e4" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="#2d6a4f"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          transform="rotate(-90 22 22)"
        />
        <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1a1a1a">
          {shown}
        </text>
      </svg>
      <span className="text-center text-[10px] leading-tight text-neutral-500">{label}</span>
    </div>
  );
}

export default function BigFiveRings({ bigFive }: { bigFive: BigFive }) {
  return (
    <div className="flex justify-between gap-1">
      {BIG_FIVE_LABELS.map(({ key, label }) => (
        <Ring key={key} value={bigFive[key]} label={label} />
      ))}
    </div>
  );
}
