// Avatar v1 — a symbolic SVG figure, built not uploaded. It starts as a
// bare silhouette and gains small detail badges as the Mirror learns real
// things about the user (see lib/avatar.ts). No photo, no face likeness,
// no uploaded image: the details are a visual echo of the story, not a
// picture of the person.
import { traitLabel, type AvatarTrait } from "@/lib/avatar";

// Fixed slots around the figure, one per trait, so details appear in a
// stable place as they are earned.
const SLOTS: Record<AvatarTrait, { x: number; y: number }> = {
  photography: { x: 158, y: 62 },
  music: { x: 42, y: 62 },
  reading: { x: 162, y: 138 },
  running: { x: 38, y: 138 },
  cooking: { x: 100, y: 22 },
  travel: { x: 168, y: 100 },
  glasses: { x: 100, y: 78 },
};

function Badge({ trait, x, y }: { trait: AvatarTrait; x: number; y: number }) {
  if (trait === "glasses") {
    // Glasses sit on the face itself, not in a badge.
    return (
      <g stroke="#e3ab4f" strokeWidth="2.5" fill="none" aria-label="Glasses">
        <circle cx="86" cy="78" r="10" />
        <circle cx="114" cy="78" r="10" />
        <line x1="96" y1="78" x2="104" y2="78" />
        <line x1="76" y1="78" x2="68" y2="74" />
        <line x1="124" y1="78" x2="132" y2="74" />
      </g>
    );
  }
  return (
    <g aria-label={traitLabel(trait)}>
      <circle cx={x} cy={y} r="14" fill="#221e17" stroke="#e3ab4f" strokeWidth="1.5" />
      {trait === "photography" && (
        <g stroke="#e3ab4f" strokeWidth="1.8" fill="none">
          <rect x={x - 8} y={y - 5} width="16" height="11" rx="2" />
          <circle cx={x} cy={y + 1} r="3.2" />
          <line x1={x - 4} y1={y - 5} x2={x - 2} y2={y - 8} />
          <line x1={x + 4} y1={y - 5} x2={x + 2} y2={y - 8} />
        </g>
      )}
      {trait === "music" && (
        <g stroke="#e3ab4f" strokeWidth="1.8" fill="#e3ab4f">
          <circle cx={x - 3} cy={y + 4} r="2.6" />
          <line x1={x - 3} y1={y + 4} x2={x - 3} y2={y - 6} strokeWidth="1.8" />
          <line x1={x - 3} y1={y - 6} x2={x + 4} y2={y - 3} strokeWidth="1.8" />
        </g>
      )}
      {trait === "reading" && (
        <g stroke="#e3ab4f" strokeWidth="1.6" fill="none">
          <path d={`M ${x - 7} ${y - 6} h 14 v 12 h -14 z`} />
          <line x1={x} y1={y - 6} x2={x} y2={y + 6} />
          <line x1={x - 4} y1={y - 2} x2={x - 1} y2={y - 2} />
          <line x1={x + 1} y1={y + 1} x2={x + 4} y2={y + 1} />
        </g>
      )}
      {trait === "running" && (
        <g stroke="#e3ab4f" strokeWidth="1.8" fill="none">
          <line x1={x - 8} y1={y} x2={x + 8} y2={y} />
          <rect x={x - 10} y={y - 5} width="4" height="10" rx="1" fill="#e3ab4f" stroke="none" />
          <rect x={x + 6} y={y - 5} width="4" height="10" rx="1" fill="#e3ab4f" stroke="none" />
        </g>
      )}
      {trait === "cooking" && (
        <g stroke="#e3ab4f" strokeWidth="1.6" fill="none">
          <path d={`M ${x - 7} ${y - 2} h 14 v 6 a 3 3 0 0 1 -3 3 h -8 a 3 3 0 0 1 -3 -3 z`} />
          <line x1={x - 4} y1={y - 5} x2={x + 4} y2={y - 5} />
          <line x1={x} y1={y - 5} x2={x} y2={y - 8} />
        </g>
      )}
      {trait === "travel" && (
        <g stroke="#e3ab4f" strokeWidth="1.6" fill="#e3ab4f" strokeLinejoin="round">
          <path d={`M ${x} ${y - 8} L ${x + 7} ${y + 5} L ${x} ${y + 2} L ${x - 7} ${y + 5} Z`} />
        </g>
      )}
    </g>
  );
}

export default function AvatarFigure({ traits }: { traits: AvatarTrait[] }) {
  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="Your avatar — built from your story, not a photo">
        <circle cx="100" cy="100" r="90" fill="#1b1812" stroke="#3a332a" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="90" fill="none" stroke="#e3ab4f" strokeWidth="1" opacity="0.25" />
        {/* Silhouette — deliberately featureless. The details are the badges. */}
        <circle cx="100" cy="78" r="30" fill="#4a4234" />
        <path d="M 52 172 C 52 128 148 128 148 172 Z" fill="#4a4234" />
        <circle cx="100" cy="78" r="30" fill="none" stroke="#e3ab4f" strokeWidth="1.5" opacity="0.5" />
        {traits.map((trait) => {
          const slot = SLOTS[trait];
          return <Badge key={trait} trait={trait} x={slot.x} y={slot.y} />;
        })}
      </svg>
      <p className="mt-1 text-center text-xs leading-relaxed text-sand">
        {traits.length === 0
          ? "A blank start — your avatar takes shape as the Mirror learns you."
          : `${traits.length} detail${traits.length > 1 ? "s" : ""} so far: ${traits.map(traitLabel).join(" · ")}`}
      </p>
    </div>
  );
}
