import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * Bill not found: a faded blue receipt with empty dashed rows, and a violet
 * magnifier badge holding a "?", i.e. "we looked, it isn't here".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), violet badge,
 * an amber sparkle. Content is white, no outline. Shares its receipt geometry
 * with sb-spot-empty-receipt.
 */
export function BillNotFoundSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "violet", "amber"] as const);
  const paper =
    "M32 26 H76 Q82 26 82 32 V90 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V32 Q26 26 32 26 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-bill-not-found">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M22 20 Q23 25 28 26 Q23 27 22 32 Q21 27 16 26 Q21 25 22 20 Z" fill={g.fill("amber")} />
      <circle cx="100" cy="30" r="3" fill={g.fill("violet")} />

      {/* Receipt, slightly faded: nothing to show */}
      <path d={paper} fill={g.fill("blue")} fillOpacity="0.75" />

      {/* Empty rows (dashed = not filled in) */}
      <g stroke="#FFFFFF" strokeLinecap="round" strokeOpacity="0.85">
        <line x1="40" y1="38" x2="68" y2="38" strokeWidth="5" />
        <line x1="35" y1="52" x2="73" y2="52" strokeWidth="3.5" strokeDasharray="1 7" />
        <line x1="35" y1="63" x2="73" y2="63" strokeWidth="3.5" strokeDasharray="1 7" />
        <line x1="35" y1="74" x2="60" y2="74" strokeWidth="3.5" strokeDasharray="1 7" />
      </g>

      {/* Magnifier badge: white ring, violet lens, white "?" */}
      <rect x="93" y="95" width="16" height="7" rx="3.5" transform="rotate(45 93 95)" fill={g.fill("violet")} />
      <circle cx="82" cy="82" r="18" fill="#FFFFFF" />
      <circle cx="82" cy="82" r="14.5" fill={g.fill("violet")} />
      <path
        d="M77.5 78.5 Q77.5 73.5 82 73.5 Q86.5 73.5 86.5 78 Q86.5 81 82.5 82.5 V85"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="82.5" cy="90" r="1.9" fill="#FFFFFF" />
    </SpotIllustration>
  );
}
