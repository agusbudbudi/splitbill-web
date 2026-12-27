import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/**
 * Empty item list: a blank receipt with an open (dashed) slot and a "+"
 * badge, i.e. "nothing here yet, add the first item".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), green badge
 * (add = positive), amber + violet sparkles. Content is white, no outline.
 */
export function EmptyReceiptSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber"] as const);
  const paper =
    "M32 26 H76 Q82 26 82 32 V90 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V32 Q26 26 32 26 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-empty-receipt">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M100 20 Q101 25 106 26 Q101 27 100 32 Q99 27 94 26 Q99 25 100 20 Z" fill={g.fill("amber")} />
      <circle cx="21" cy="94" r="3" fill={HUES.violet.from} />

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Content in white: header, two rows, the empty slot, the total divider */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="40" y1="36" x2="68" y2="36" strokeWidth="5" />
        <line x1="33" y1="47" x2="55" y2="47" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="65" y1="47" x2="75" y2="47" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="33" y1="56" x2="51" y2="56" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="65" y1="56" x2="75" y2="56" strokeWidth="4" strokeOpacity="0.75" />
        <rect x="32.5" y="63.5" width="43" height="10" rx="3" strokeWidth="2" strokeDasharray="3 3" />
        <line x1="33" y1="81" x2="75" y2="81" strokeWidth="2" strokeDasharray="2 4" strokeOpacity="0.6" />
      </g>

      {/* Badge: white ring separates it from the receipt, green face, white plus */}
      <circle cx="84" cy="86" r="16" fill="#FFFFFF" />
      <circle cx="84" cy="86" r="13" fill={g.fill("green")} />
      <path d="M84 80.5 V91.5 M78.5 86 H89.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </SpotIllustration>
  );
}
