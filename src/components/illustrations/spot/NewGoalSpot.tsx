import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/**
 * New goal: a dartboard with an arrow in the bullseye plus a "+" badge, i.e.
 * "set a shared savings target". Spot counterpart of GoalMiniIcon.
 *
 * Solid-gradient style, multi-hue: blue board and fletching (the subject),
 * green badge (add = positive), amber + violet sparkles. Rings are white, no
 * outline.
 */
export function NewGoalSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber"] as const);

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-new-goal">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M24 14 Q25 19 30 20 Q25 21 24 26 Q23 21 18 20 Q23 19 24 14 Z" fill={g.fill("amber")} />
      <circle cx="104" cy="56" r="3" fill={HUES.violet.from} />

      {/* Fletching past the rim, same blue so board + arrow read as one shape */}
      <path d="M78 36 L83 17 L90 25 L98 31 Z" fill={g.fill("blue")} />

      {/* Board */}
      <circle cx="54" cy="60" r="36" fill={g.fill("blue")} />
      <circle cx="54" cy="60" r="23" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="5" />
      <circle cx="54" cy="60" r="10" fill="#FFFFFF" />
      <circle cx="54" cy="60" r="4.5" fill={g.fill("blue")} />
      {/* Gloss on the upper left of the board */}
      <path d="M27 50 Q31 36 45 30" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" />

      {/* Shaft from the bullseye to the rim */}
      <path d="M56 58 L79 35" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />

      {/* Badge: white ring separates it from the board, green face, white plus */}
      <circle cx="86" cy="88" r="16" fill="#FFFFFF" />
      <circle cx="86" cy="88" r="13" fill={g.fill("green")} />
      <path d="M86 82.5 V93.5 M80.5 88 H91.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </SpotIllustration>
  );
}
