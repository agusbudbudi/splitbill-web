import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES, SPOT } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/** A 36-wide receipt with a torn top edge; its lower part hides in the pocket. */
const RECEIPT = "M0 4 L4.5 0 L9 4 L13.5 0 L18 4 L22.5 0 L27 4 L31.5 0 L36 4 V60 H0 Z";

/**
 * Receipts put away for later: three receipts fanned out of a stitched pocket,
 * with a check badge, i.e. "saved, split them whenever".
 *
 * Solid-gradient style, multi-hue: blue pocket (the subject), amber and violet
 * receipts behind a pale blue one, green badge (done). White gaps, no outline.
 */
export function ReceiptPocketSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber", "violet"] as const);

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-receipt-pocket">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M107 15 Q108 20 113 21 Q108 22 107 27 Q106 22 101 21 Q106 20 107 15 Z" fill={g.fill("amber")} />
      <circle cx="10" cy="46" r="3" fill={HUES.violet.from} />

      {/* Back receipts, leaning outwards */}
      <g transform="translate(13 33) rotate(-18)">
        <path d={RECEIPT} fill={g.fill("amber")} />
        <g stroke={SPOT.white} strokeLinecap="round" strokeWidth="4">
          <line x1="8" y1="14" x2="15" y2="14" />
        </g>
      </g>
      <g transform="translate(68.8 21.9) rotate(18)">
        <path d={RECEIPT} fill={g.fill("violet")} />
        <g stroke={SPOT.white} strokeLinecap="round" strokeWidth="4">
          <line x1="21" y1="14" x2="28" y2="14" />
        </g>
      </g>

      {/* Front receipt: the white stroke keeps it apart from the two behind */}
      <g transform="translate(40 11)">
        <path d={RECEIPT} fill={SPOT.brandTint} stroke={SPOT.white} strokeWidth="6" strokeLinejoin="round" />
        <path d={RECEIPT} fill={SPOT.brandTint} />
        <g stroke={SPOT.brand} strokeLinecap="round">
          <line x1="11" y1="15" x2="25" y2="15" strokeWidth="5" />
          <g strokeWidth="4" strokeOpacity="0.55">
            <line x1="8" y1="26" x2="16" y2="26" />
            <line x1="25" y1="26" x2="28" y2="26" />
            <line x1="8" y1="35" x2="14" y2="35" />
            <line x1="23" y1="35" x2="28" y2="35" />
          </g>
        </g>
      </g>

      {/* Pocket: white gap, blue body, lighter hem and a stitched seam */}
      <path
        d="M22 54 H94 Q101 54 101 61 V88 Q101 95 94.5 97.5 L63 109 Q58 111 53 109 L21.5 97.5 Q15 95 15 88 V61 Q15 54 22 54 Z"
        fill={SPOT.white}
      />
      <path
        d="M23 57 H93 Q98 57 98 62 V87 Q98 92.5 93 94.5 L62.5 106 Q58 107.5 53.5 106 L23 94.5 Q18 92.5 18 87 V62 Q18 57 23 57 Z"
        fill={g.fill("blue")}
      />
      <path d="M23 57 H93 Q98 57 98 62 V68 H18 V62 Q18 57 23 57 Z" fill={SPOT.white} fillOpacity="0.28" />
      <path
        d="M25 75 V84 Q25 88 29 89.5 L55.5 99.3 Q58 100.2 60.5 99.3 L74 94.3"
        stroke={SPOT.white}
        strokeOpacity="0.7"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 5"
      />

      {/* Badge: white ring, green face, white check */}
      <circle cx="93" cy="91" r="16" fill={SPOT.white} />
      <circle cx="93" cy="91" r="13" fill={g.fill("green")} />
      <path d="M87 91.5 L91.5 96 L99.5 87" stroke={SPOT.white} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </SpotIllustration>
  );
}
