import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * AI scan couldn't reach the server: the receipt in its scan frame with a
 * slate "no wifi" badge, i.e. "check your connection and try again".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), violet scan
 * brackets, slate badge (slate = inactive/offline). Content is white (faint:
 * nothing is being read), no scan line, no sparkle. Shares its geometry with
 * sb-spot-scan-receipt / -locked / -unreadable.
 */
export function ScanOfflineSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "violet", "slate"] as const);
  const paper =
    "M42 28 H78 Q84 28 84 34 V92 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V34 Q36 28 42 28 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-scan-offline">
      {g.defs}

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Content in white: header crisp, rows faint (scanning is paused) */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="48" y1="39" x2="72" y2="39" strokeWidth="5" />
        <g strokeWidth="4" strokeOpacity="0.55">
          <line x1="43" y1="50" x2="60" y2="50" />
          <line x1="69" y1="50" x2="77" y2="50" />
          <line x1="43" y1="60" x2="56" y2="60" />
          <line x1="69" y1="60" x2="77" y2="60" />
          <line x1="43" y1="70" x2="58" y2="70" />
        </g>
      </g>

      {/* Scan frame: violet corner brackets */}
      <g stroke={g.fill("violet")} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        {/* Thick, card-like rounded corners (radius 13) */}
        <path d="M18 38 V31 Q18 18 31 18 H38" />
        <path d="M82 18 H89 Q102 18 102 31 V38" />
        <path d="M102 82 V89 Q102 102 89 102 H82" />
        <path d="M38 102 H31 Q18 102 18 89 V82" />
      </g>

      {/* No-wifi badge: white ring, slate face, white wifi arcs with a slash */}
      <circle cx="84" cy="84" r="17" fill="#FFFFFF" />
      <circle cx="84" cy="84" r="14" fill={g.fill("slate")} />
      <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
        <path d="M76 81.5 Q84 74.5 92 81.5" strokeWidth="2.6" />
        <path d="M79.5 85.5 Q84 82 88.5 85.5" strokeWidth="2.6" />
        <path d="M77 76 L91 92" strokeWidth="2.8" />
      </g>
      <circle cx="84" cy="89.5" r="1.9" fill="#FFFFFF" />
    </SpotIllustration>
  );
}
