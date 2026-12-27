import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * Scan quota used up: the receipt in its scan frame, with an amber lock badge
 * and no scan line, i.e. "scanning is locked for now".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), violet scan
 * brackets, amber lock badge and sparkle. Content is white, no outline.
 * Shares its geometry with sb-spot-scan-receipt so the two read as a pair.
 */
export function ScanLockedSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "violet", "amber"] as const);
  const paper =
    "M42 28 H78 Q84 28 84 34 V92 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V34 Q36 28 42 28 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-scan-locked">
      {g.defs}

      {/* One amber sparkle top-right */}
      <path d="M94 30 Q95 35 100 36 Q95 37 94 42 Q93 37 88 36 Q93 35 94 30 Z" fill={g.fill("amber")} />

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Content in white: header, item rows */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="48" y1="39" x2="72" y2="39" strokeWidth="5" />
        <line x1="43" y1="50" x2="60" y2="50" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="69" y1="50" x2="77" y2="50" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="43" y1="60" x2="56" y2="60" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="69" y1="60" x2="77" y2="60" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="43" y1="70" x2="58" y2="70" strokeWidth="4" strokeOpacity="0.75" />
      </g>

      {/* Scan frame: violet corner brackets (no scan line: scanning is paused) */}
      <g stroke={g.fill("violet")} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 31 V25 Q18 18 25 18 H31" />
        <path d="M89 18 H95 Q102 18 102 25 V31" />
        <path d="M102 89 V95 Q102 102 95 102 H89" />
        <path d="M31 102 H25 Q18 102 18 95 V89" />
      </g>

      {/* Lock badge: white ring, amber face, white padlock */}
      <circle cx="84" cy="84" r="17" fill="#FFFFFF" />
      <circle cx="84" cy="84" r="14" fill={g.fill("amber")} />
      <path d="M79 82.5 V79.5 Q79 74.5 84 74.5 Q89 74.5 89 79.5 V82.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="76" y="81.5" width="16" height="11.5" rx="3" fill="#FFFFFF" />
      <circle cx="84" cy="87.25" r="1.8" fill={g.fill("amber")} />
    </SpotIllustration>
  );
}
