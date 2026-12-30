import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import type { HueName } from "./tokens";
import { useHueGradients } from "./useHueGradients";

interface SpotProps {
  className?: string;
  title?: string;
}

interface EmailSpotProps extends SpotProps {
  iconId: string;
  badge: HueName;
  children: React.ReactNode;
}

/**
 * Email verification: a blue envelope with a round status badge at the bottom
 * right. The four variants share the envelope and differ only in the badge.
 */
function EmailSpot({ className, title, iconId, badge, children }: EmailSpotProps) {
  const g = useHueGradients(["blue", badge]);

  return (
    <SpotIllustration className={className} title={title} iconId={iconId}>
      {g.defs}
      <rect x="16" y="30" width="80" height="58" rx="10" fill={g.fill("blue")} />
      {/* Flap, then the two bottom folds, fainter */}
      <g stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M26 41 L51 61 Q56 65 61 61 L86 41" strokeWidth="5" />
        <path d="M26 78 L40 66" strokeWidth="4" strokeOpacity="0.55" />
      </g>
      <circle cx="88" cy="82" r="20" fill="#FFFFFF" />
      <circle cx="88" cy="82" r="16.5" fill={g.fill(badge)} />
      {children}
    </SpotIllustration>
  );
}

export function EmailPendingSpot(props: SpotProps) {
  return (
    <EmailSpot {...props} iconId="sb-spot-email-pending" badge="amber">
      <g fill="#FFFFFF">
        <circle cx="80.5" cy="82" r="2.5" />
        <circle cx="88" cy="82" r="2.5" />
        <circle cx="95.5" cy="82" r="2.5" />
      </g>
    </EmailSpot>
  );
}

export function EmailVerifiedSpot(props: SpotProps) {
  return (
    <EmailSpot {...props} iconId="sb-spot-email-verified" badge="green">
      <path d="M80.5 82.5 L86 88 L96 77" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </EmailSpot>
  );
}

export function EmailInvalidSpot(props: SpotProps) {
  return (
    <EmailSpot {...props} iconId="sb-spot-email-invalid" badge="amber">
      <path d="M88 73.5 V83.5" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="88" cy="90.5" r="2.3" fill="#FFFFFF" />
    </EmailSpot>
  );
}

export function EmailOfflineSpot(props: SpotProps) {
  return (
    <EmailSpot {...props} iconId="sb-spot-email-offline" badge="slate">
      <g stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round">
        <path d="M79 79 Q88 71 97 79" />
        <path d="M83 84 Q88 80 93 84" />
        <path d="M80 73 L96 91" />
      </g>
      <circle cx="88" cy="89" r="2.1" fill="#FFFFFF" />
    </EmailSpot>
  );
}
