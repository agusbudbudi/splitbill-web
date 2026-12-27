import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * Totals don't match: a receipt whose total line is flagged amber, with an
 * amber "!" badge, i.e. "check this against the printed receipt".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), amber flag and
 * badge, a violet sparkle. Content is white, no outline. Shares its receipt
 * geometry with sb-spot-empty-receipt.
 */
export function ReceiptMismatchSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "amber", "violet"] as const);
  const paper =
    "M32 26 H76 Q82 26 82 32 V90 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V32 Q26 26 32 26 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-receipt-mismatch">
      {g.defs}

      {/* Sparkles: violet star, amber dot */}
      <path d="M100 20 Q101 25 106 26 Q101 27 100 32 Q99 27 94 26 Q99 25 100 20 Z" fill={g.fill("violet")} />
      <circle cx="21" cy="94" r="3" fill={g.fill("amber")} />

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Content in white: header, rows */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="40" y1="36" x2="68" y2="36" strokeWidth="5" />
        <line x1="33" y1="47" x2="55" y2="47" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="65" y1="47" x2="75" y2="47" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="33" y1="56" x2="51" y2="56" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="65" y1="56" x2="75" y2="56" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="33" y1="81" x2="75" y2="81" strokeWidth="2" strokeDasharray="2 4" strokeOpacity="0.6" />
      </g>

      {/* Total line flagged amber (a rounded rect so the gradient has a box) */}
      <rect x="31" y="64" width="46" height="10" rx="5" fill={g.fill("amber")} />
      <rect x="35" y="67.5" width="16" height="3" rx="1.5" fill="#FFFFFF" />
      <rect x="61" y="67.5" width="12" height="3" rx="1.5" fill="#FFFFFF" />

      {/* Badge: white ring, amber face, white "!" */}
      <circle cx="84" cy="86" r="16" fill="#FFFFFF" />
      <circle cx="84" cy="86" r="13" fill={g.fill("amber")} />
      <path d="M84 79 V88" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="84" cy="93" r="1.9" fill="#FFFFFF" />
    </SpotIllustration>
  );
}
