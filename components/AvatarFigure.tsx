// Avatar v1 — built, not uploaded. Base is the generated androgynous
// wireframe image (/public/avatar-wireframe.svg): gold line art on dark,
// blank face, no photo, no face likeness, no uploaded image. Earned trait
// details from lib/avatar.ts sit beside it as small gold chips — a visual
// echo of the story, not a picture of the person. The wireframe is NOT a
// photo; the no-photos rule still stands.
import { traitLabel, type AvatarTrait } from "@/lib/avatar";

const WIREFRAME_SRC = "/avatar-wireframe.svg";

function ChipIcon({ trait }: { trait: AvatarTrait }) {
  // Small gold line icons, drawn in a 28x28 box.
  const common = { stroke: "#e3ab4f", strokeWidth: 1.8, fill: "none" } as const;
  if (trait === "glasses") {
    return (
      <g {...common} strokeWidth={2}>
        <circle cx="10" cy="14" r="4.5" />
        <circle cx="20" cy="14" r="4.5" />
        <line x1="14.5" y1="14" x2="15.5" y2="14" />
      </g>
    );
  }
  if (trait === "photography") {
    return (
      <g {...common}>
        <rect x="6" y="10" width="18" height="12" rx="2" />
        <circle cx="15" cy="16" r="3.5" />
      </g>
    );
  }
  if (trait === "music") {
    return (
      <g stroke="#e3ab4f" strokeWidth="1.8" fill="#e3ab4f">
        <circle cx="12" cy="20" r="2.6" />
        <line x1="12" y1="20" x2="12" y2="9" />
        <line x1="12" y1="9" x2="19" y2="12" />
      </g>
    );
  }
  if (trait === "reading") {
    return (
      <g {...common} strokeWidth={1.6}>
        <path d="M 8 8 h 14 v 13 h -14 z" />
        <line x1="15" y1="8" x2="15" y2="21" />
      </g>
    );
  }
  if (trait === "running") {
    return (
      <g {...common}>
        <line x1="7" y1="15" x2="23" y2="15" />
        <rect x="5" y="10" width="4" height="10" rx="1" fill="#e3ab4f" stroke="none" />
        <rect x="21" y="10" width="4" height="10" rx="1" fill="#e3ab4f" stroke="none" />
      </g>
    );
  }
  if (trait === "cooking") {
    return (
      <g {...common} strokeWidth={1.6}>
        <path d="M 8 13 h 14 v 6 a 3 3 0 0 1 -3 3 h -8 a 3 3 0 0 1 -3 -3 z" />
        <line x1="11" y1="10" x2="19" y2="10" />
      </g>
    );
  }
  // travel
  return (
    <g stroke="#e3ab4f" strokeWidth="1.6" fill="#e3ab4f" strokeLinejoin="round">
      <path d="M 15 6 L 22 20 L 15 17 L 8 20 Z" />
    </g>
  );
}

export default function AvatarFigure({
  traits,
  size = 160,
  showCaption = true,
}: {
  traits: AvatarTrait[];
  size?: number;
  showCaption?: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={WIREFRAME_SRC}
        alt="Your avatar — a blank wireframe, built from your story, not a photo"
        width={size}
        height={size}
        className="rounded-full object-cover ring-1 ring-line"
        style={{ width: size, height: size }}
      />
      {traits.length > 0 && (
        <div className="mt-2 flex max-w-full flex-wrap items-center justify-center gap-1.5">
          {traits.map((trait) => (
            <span
              key={trait}
              title={traitLabel(trait)}
              className="flex items-center gap-1 rounded-full bg-room px-2 py-0.5 text-[10px] font-semibold text-ember ring-1 ring-line"
            >
              <svg width="14" height="14" viewBox="0 0 30 30" aria-hidden="true">
                <ChipIcon trait={trait} />
              </svg>
              {traitLabel(trait)}
            </span>
          ))}
        </div>
      )}
      {showCaption && (
        <p className="mt-1 text-center text-xs leading-relaxed text-sand">
          {traits.length === 0
            ? "A blank start — your avatar takes shape as the Mirror learns you."
            : `${traits.length} detail${traits.length > 1 ? "s" : ""} earned from your story.`}
        </p>
      )}
    </div>
  );
}
