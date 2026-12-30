import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/**
 * New invoice: a document with a folded corner, a few rows and a bold total,
 * plus a "+" badge, i.e. "make an invoice".
 *
 * Solid-gradient style, multi-hue: blue document (the subject), green badge
 * (add = positive), amber + violet sparkles. Content is white, no outline.
 */
export function NewInvoiceSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber"] as const);

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-new-invoice">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M100 24 Q101 29 106 30 Q101 31 100 36 Q99 31 94 30 Q99 29 100 24 Z" fill={g.fill("amber")} />
      <circle cx="19" cy="88" r="3" fill={HUES.violet.from} />

      {/* Document with its top-right corner folded over */}
      <path
        d="M34 18 H63 Q66 18 68 20 L82 34 Q84 36 84 39 V92 Q84 99 77 99 H34 Q27 99 27 92 V25 Q27 18 34 18 Z"
        fill={g.fill("blue")}
      />
      <path d="M65 18.3 V30 Q65 37 72 37 H83.7 Q83.4 35.4 82 34 L68 20 Q66.6 18.6 65 18.3 Z" fill="#FFFFFF" fillOpacity="0.55" />

      {/* Content in white: header, two rows, the divider, a bold total */}
      <g stroke="#FFFFFF" strokeLinecap="round">
        <line x1="37" y1="34" x2="54" y2="34" strokeWidth="5" />
        <line x1="36" y1="51" x2="58" y2="51" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="67" y1="51" x2="75" y2="51" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="36" y1="61" x2="52" y2="61" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="67" y1="61" x2="75" y2="61" strokeWidth="4" strokeOpacity="0.75" />
        <line x1="36" y1="71" x2="75" y2="71" strokeWidth="2" strokeDasharray="2 4" strokeOpacity="0.6" />
        <line x1="37" y1="83" x2="56" y2="83" strokeWidth="5" />
      </g>

      {/* Badge: white ring separates it from the document, green face, white plus */}
      <circle cx="84" cy="88" r="16" fill="#FFFFFF" />
      <circle cx="84" cy="88" r="13" fill={g.fill("green")} />
      <path d="M84 82.5 V93.5 M78.5 88 H89.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </SpotIllustration>
  );
}
