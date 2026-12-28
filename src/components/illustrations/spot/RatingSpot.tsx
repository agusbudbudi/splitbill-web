import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { useHueGradients } from "./useHueGradients";

/**
 * Rate the app: a blue speech bubble holding a row of stars, with a big amber
 * star badge, i.e. "leave a review / give a rating".
 *
 * Solid-gradient style, multi-hue: blue bubble (the subject), amber star
 * badge, a violet sparkle. Content is white, no outline.
 */
export function RatingSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "amber", "violet"] as const);

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-rating">
      {g.defs}

      {/* Sparkles: violet star, amber dot */}
      <path d="M98 18 Q99 23 104 24 Q99 25 98 30 Q97 25 92 24 Q97 23 98 18 Z" fill={g.fill("violet")} />
      <circle cx="20" cy="30" r="3" fill={g.fill("amber")} />

      {/* Speech bubble with a tail at the bottom left */}
      <path
        d="M30 30 H86 Q94 30 94 38 V66 Q94 74 86 74 H46 L33 86 V74 H30 Q22 74 22 66 V38 Q22 30 30 30 Z"
        fill={g.fill("blue")}
        stroke={g.fill("blue")}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Row of white stars (rounded via a same-colour stroke) */}
      <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M40.00 45.80 L41.70 49.65 L45.90 50.08 L42.76 52.90 L43.64 57.02 L40.00 54.90 L36.36 57.02 L37.24 52.90 L34.10 50.08 L38.30 49.65 Z" />
        <path d="M57.00 45.80 L58.70 49.65 L62.90 50.08 L59.76 52.90 L60.64 57.02 L57.00 54.90 L53.36 57.02 L54.24 52.90 L51.10 50.08 L55.30 49.65 Z" />
        <path d="M74.00 45.80 L75.70 49.65 L79.90 50.08 L76.76 52.90 L77.64 57.02 L74.00 54.90 L70.36 57.02 L71.24 52.90 L68.10 50.08 L72.30 49.65 Z" fillOpacity="0.55" strokeOpacity="0.55" />
      </g>

      {/* Badge: white ring, big amber star */}
      <circle cx="84" cy="83" r="19" fill="#FFFFFF" />
      <path
        d="M84.00 67.00 L88.11 76.34 L98.27 77.36 L90.66 84.16 L92.82 94.14 L84.00 89.00 L75.18 94.14 L77.34 84.16 L69.73 77.36 L79.89 76.34 Z"
        fill={g.fill("amber")}
        stroke={g.fill("amber")}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </SpotIllustration>
  );
}
