import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * Receipt capture: a receipt framed by scan brackets with a scan line across
 * it, i.e. "point the camera at your receipt".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), violet scan
 * brackets, amber scan bar and sparkle. Content is white, no outline.
 */
export function ScanReceiptSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "violet", "amber"] as const);
  const paper =
    "M42 28 H78 Q84 28 84 34 V92 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V34 Q36 28 42 28 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-scan-receipt">
      {g.defs}

      {/* One amber sparkle in the gap between receipt and frame */}
      <path d="M94 30 Q95 35 100 36 Q95 37 94 42 Q93 37 88 36 Q93 35 94 30 Z" fill={g.fill("amber")} />

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Content in white: header, item rows, total */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="48" y1="39" x2="72" y2="39" strokeWidth="5" />
        <line x1="43" y1="50" x2="60" y2="50" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="69" y1="50" x2="77" y2="50" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="43" y1="71" x2="58" y2="71" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="69" y1="71" x2="77" y2="71" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="43" y1="81" x2="53" y2="81" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="65" y1="81" x2="77" y2="81" strokeWidth="4" />
      </g>

      {/* Scan effect: violet corner brackets + amber scan bar (a rect, so the gradient has a box) */}
      <g stroke={g.fill("violet")} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 31 V25 Q18 18 25 18 H31" />
        <path d="M89 18 H95 Q102 18 102 25 V31" />
        <path d="M102 89 V95 Q102 102 95 102 H89" />
        <path d="M31 102 H25 Q18 102 18 95 V89" />
      </g>
      <rect x="24" y="58.5" width="72" height="4" rx="2" fill={g.fill("amber")} />
    </SpotIllustration>
  );
}
