import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/**
 * Saved split bill: a bill card with three people rows and a total, a coin
 * peeking from behind and a check badge, i.e. "your split bill is kept safe
 * (in your account)".
 *
 * Solid-gradient style, multi-hue: blue card (the subject), green badge
 * (saved = success), amber coin + sparkle, violet dot. Content is white, no
 * outline.
 */
export function SavedBillSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber"] as const);
  const rows = [42, 54, 66];

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-saved-bill">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M98 18 Q99 23 104 24 Q99 25 98 30 Q97 25 92 24 Q97 23 98 18 Z" fill={g.fill("amber")} />
      <circle cx="21" cy="94" r="3" fill={HUES.violet.from} />

      {/* Coin behind the card's top-left corner */}
      <circle cx="29" cy="31" r="12" fill={g.fill("amber")} />
      <circle cx="29" cy="31" r="7.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2" />

      {/* Bill card: solid blue, white ring separates it from the coin */}
      <rect x="34" y="22" width="52" height="72" rx="6" fill={g.fill("blue")} stroke="#FFFFFF" strokeWidth="3" />

      {/* Header */}
      <rect x="48" y="29" width="24" height="5" rx="2.5" fill="#FFFFFF" />

      {/* People rows: avatar, name, amount */}
      {rows.map((y) => (
        <g key={y}>
          <circle cx="43.5" cy={y} r="4" fill="#FFFFFF" />
          <rect x="50.5" y={y - 2} width="14" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.75" />
          <rect x="70" y={y - 2} width="9" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.75" />
        </g>
      ))}

      {/* Total: divider + bold amount */}
      <line x1="40" y1="75" x2="80" y2="75" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="2 4" strokeOpacity="0.6" strokeLinecap="round" />
      <rect x="40" y="81" width="12" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.75" />

      {/* Badge: white ring, green face, white check */}
      <circle cx="84" cy="86" r="16" fill="#FFFFFF" />
      <circle cx="84" cy="86" r="13" fill={g.fill("green")} />
      <path d="M78 86.5 L82.5 91 L90.5 81.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </SpotIllustration>
  );
}
