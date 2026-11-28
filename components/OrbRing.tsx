// Concentric-circle Mirror visualisation — the five orbs as rings.
// A ring fills (ember) when its orb is sufficient; otherwise it is a
// faint outline. No photos — the circles ARE the profile.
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
            fill={filled ? "#e3ab4f" : "none"}
            fillOpacity={filled ? 0.85 - i * 0.1 : 0}
            stroke={active ? "#e3ab4f" : "#3a332a"}
            strokeWidth={active ? 2.5 : 1.5}
          />
        );
      })}
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fill="#a89c86" fontWeight="600">
        {ORBS.filter((o) => states[o.id].sufficient).length} / 5
      </text>
    </svg>
  );
}
