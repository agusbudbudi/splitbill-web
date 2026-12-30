import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/**
 * No bank account or e-wallet saved yet: a wallet with a card peeking out and a
 * "+" badge, i.e. "add the first one".
 *
 * Solid-gradient style, multi-hue: blue wallet (the subject), amber card, green
 * badge (add = positive). Content is white, no outline.
 */
export function EmptyWalletSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber"] as const);

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-empty-wallet">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M101 18 Q102 23 107 24 Q102 25 101 30 Q100 25 95 24 Q100 23 101 18 Z" fill={g.fill("amber")} />
      <circle cx="15" cy="96" r="3" fill={HUES.violet.from} />

      {/* Card peeking out of the wallet */}
      <g transform="rotate(-8 54 40)">
        <rect x="28" y="24" width="54" height="36" rx="5" fill={g.fill("amber")} />
        <rect x="35" y="31" width="10" height="7" rx="2" fill="#FFFFFF" fillOpacity="0.85" />
      </g>

      {/* Wallet: white gap separates it from the card */}
      <rect x="17" y="41" width="78" height="55" rx="12" fill="#FFFFFF" />
      <rect x="20" y="44" width="72" height="49" rx="9" fill={g.fill("blue")} />
      <line x1="30" y1="54" x2="58" y2="54" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.75" />

      {/* Clasp */}
      <path d="M92 59 H77 a8.5 8.5 0 0 0 0 17 H92 Z" fill="#FFFFFF" />
      <circle cx="78" cy="67.5" r="3.5" fill={g.fill("blue")} />

      {/* Badge: white ring, green face, white plus */}
      <circle cx="88" cy="92" r="16" fill="#FFFFFF" />
      <circle cx="88" cy="92" r="13" fill={g.fill("green")} />
      <path d="M88 86.5 V97.5 M82.5 92 H93.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </SpotIllustration>
  );
}
