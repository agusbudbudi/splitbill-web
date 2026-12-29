import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * Receipt capture: a receipt framed by scan brackets with a scan line across
 * it, mid-scan: rows above the line are crisp (read), rows below are faint
 * (not read yet), with a soft white glow trailing above the line.
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), violet scan
 * brackets, amber scan bar and sparkle. Content is white, no outline.
 * Family: sb-spot-scan-locked / -unreadable / -offline share this geometry.
 */
export function ScanReceiptSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "violet", "amber"] as const);
  const paper =
    "M42 28 H78 Q84 28 84 34 V92 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V34 Q36 28 42 28 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-scan-receipt">
      {g.defs}

      {/* One amber sparkle in the gap between receipt and frame */}
      {/* Sits below the top-right bracket (which ends at y 38) so they don't touch */}
      <path d="M93 41 Q94 45.5 98 46 Q94 46.5 93 51 Q92 46.5 88 46 Q92 45.5 93 41 Z" fill={g.fill("amber")} />

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Already read (above the scan line): crisp header and first row */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="48" y1="39" x2="72" y2="39" strokeWidth="5" />
        <line x1="43" y1="50" x2="60" y2="50" strokeWidth="4" />
        <line x1="69" y1="50" x2="77" y2="50" strokeWidth="4" />
      </g>
      {/* Not read yet (below the scan line): faint rows and total */}
      <g stroke="#FFFFFF" strokeLinecap="round" strokeWidth="4" strokeOpacity="0.45">
        <line x1="43" y1="71" x2="58" y2="71" />
        <line x1="69" y1="71" x2="77" y2="71" />
        <line x1="43" y1="81" x2="53" y2="81" />
        <line x1="65" y1="81" x2="77" y2="81" />
      </g>

      {/* Scan glow: stepped white light trailing above the bar, kept inside
          the paper (x 36-84). White, since amber over blue turns muddy. */}
      <rect x="36" y="47" width="48" height="11.5" fill="#FFFFFF" fillOpacity="0.14" />
      <rect x="36" y="53" width="48" height="5.5" fill="#FFFFFF" fillOpacity="0.22" />

      {/* Scan effect: violet corner brackets + amber scan bar (a rect, so the gradient has a box) */}
      <g stroke={g.fill("violet")} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        {/* Thick, card-like rounded corners (radius 13) */}
        <path d="M18 38 V31 Q18 18 31 18 H38" />
        <path d="M82 18 H89 Q102 18 102 31 V38" />
        <path d="M102 82 V89 Q102 102 89 102 H82" />
        <path d="M38 102 H31 Q18 102 18 89 V82" />
      </g>
      <rect x="24" y="58.5" width="72" height="4" rx="2" fill={g.fill("amber")} />
    </SpotIllustration>
  );
}
