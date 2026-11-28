// Concentric-circle Mirror visualisation — the five orbs as rings.
// A ring fills (emerald) when its orb is sufficient; otherwise it is a
// faint outline. No photos, no avatars — the circles ARE the profile.
import { ORBS, type OrbState, type OrbId } from "@/lib/orbs";

export default function OrbRing({
  states,
  activeId,
  size = 180,
}: {
  states: Record<OrbId, OrbState>;
  activeId?: OrbId;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const radii = [82, 64, 46, 28, 12];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Your five orbs">
      {ORBS.map((orb, i) => {
        const filled = states[orb.id].sufficient;
        const active = orb.id === activeId;
        return (
          <circle
            key={orb.id}
            cx={cx}
            cy={cy}
            r={radii[i]}
            fill={filled ? "#2d6a4f" : "none"}
            fillOpacity={filled ? 0.85 - i * 0.1 : 0}
            stroke={active ? "#2d6a4f" : "#d6d3d1"}
            strokeWidth={active ? 2.5 : 1.5}
          />
        );
      })}
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fill="#57534e" fontWeight="600">
        {ORBS.filter((o) => states[o.id].sufficient).length} / 5
      </text>
    </svg>
  );
}
