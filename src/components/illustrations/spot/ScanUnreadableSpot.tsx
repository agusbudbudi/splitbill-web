import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * AI scan failed: the receipt in its scan frame, with its rows drawn as wavy
 * (blurred) lines and an amber "?" badge, i.e. "the AI couldn't read this".
 *
 * Solid-gradient style, multi-hue: blue receipt (the subject), violet scan
 * brackets, amber badge. Content is white, no outline, no scan line, no
 * sparkle. Shares its geometry with sb-spot-scan-receipt / -locked / -offline.
 */
export function ScanUnreadableSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "violet", "amber"] as const);
  const paper =
    "M42 28 H78 Q84 28 84 34 V92 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 V34 Q36 28 42 28 Z";

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-scan-unreadable">
      {g.defs}

      {/* Receipt: solid blue gradient body */}
      <path d={paper} fill={g.fill("blue")} />

      {/* Content in white, drawn wavy: the text is too blurry to read */}
      <g stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M48 39 q3 -3 6 0 t6 0 t6 0 t6 0" strokeWidth="4.5" />
        <g strokeWidth="3.5" strokeOpacity="0.7">
          <path d="M43 50 q2.5 -2.5 5 0 t5 0 t5 0" />
          <path d="M68 50 q2.5 -2.5 5 0 t4 0" />
          <path d="M43 60 q2.5 -2.5 5 0 t5 0" />
          <path d="M68 60 q2.5 -2.5 5 0 t4 0" />
          <path d="M43 70 q2.5 -2.5 5 0 t5 0 t5 0" />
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

      {/* "?" badge: white ring, amber face, white question mark */}
      <circle cx="84" cy="84" r="17" fill="#FFFFFF" />
      <circle cx="84" cy="84" r="14" fill={g.fill("amber")} />
      <path
        d="M79.5 79.5 Q79.5 74.5 84 74.5 Q88.5 74.5 88.5 79 Q88.5 82 84 83.5 V86"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="84" cy="91" r="1.9" fill="#FFFFFF" />
    </SpotIllustration>
  );
}
