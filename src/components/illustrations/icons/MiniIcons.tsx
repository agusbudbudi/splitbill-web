import * as React from "react";
import { cn } from "@/lib/utils";
import { HUES, type HueName } from "../spot/tokens";
import { useHueGradients } from "../spot/useHueGradients";

/**
 * SplitBill mini icons: small solid glyphs (24 x 24) for tiles, list rows and
 * buttons, where a spot illustration would be too detailed. Rules in
 * .claude/skills/splitbill-spot-illustration/SKILL.md ("Mini icon").
 *
 * Construction: one solid body filled with the hue's diagonal gradient
 * (HUES[hue].from -> .to), white details on top, no outline, no background.
 */
export interface MiniIconProps {
  /** Size utility; defaults to 28px. */
  className?: string;
  /** Gradient hue. Defaults to brand blue. */
  hue?: HueName;
}

/** Frame + a per-instance gradient (useId keeps ids unique when repeated). */
function MiniIcon({
  className,
  hue = "blue",
  iconId,
  children,
}: MiniIconProps & { iconId: string; children: (fill: string) => React.ReactNode }) {
  const id = `mini-${React.useId().replace(/:/g, "")}`;
  const ramp = HUES[hue];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-7 h-7 shrink-0", className)}
      aria-hidden
      strokeLinecap="round"
      strokeLinejoin="round"
      data-icon={iconId}
    >
      <defs>
        <linearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={ramp.from} />
          <stop offset="1" stopColor={ramp.to} />
        </linearGradient>
      </defs>
      {children(`url(#${id})`)}
    </svg>
  );
}

const WHITE = "#FFFFFF";

/** Tax: a receipt with a percent sign and a total line. */
export function TaxMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-tax">
      {(fill) => (
        <>
          <path
            d="M7.75 3 H16.25 Q19 3 19 5.75 V20.5 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 V5.75 Q5 3 7.75 3 Z"
            fill={fill}
          />
          <path d="M9.75 12.75 L14.25 7.25" stroke={WHITE} strokeWidth="1.6" />
          <circle cx="10" cy="7.75" r="1.3" fill={WHITE} />
          <circle cx="14" cy="12.25" r="1.3" fill={WHITE} />
          <path d="M9 16.25 H15" stroke={WHITE} strokeOpacity="0.8" strokeWidth="1.5" />
        </>
      )}
    </MiniIcon>
  );
}

/** Service charge: a serving cloche on a tray. */
export function ServiceMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-service-charge">
      {(fill) => (
        <>
          <circle cx="12" cy="5.75" r="1.6" fill={fill} />
          <path d="M4 16.25 Q4 8.5 12 8.5 Q20 8.5 20 16.25 Z" fill={fill} />
          <rect x="2.75" y="17.25" width="18.5" height="2.5" rx="1.25" fill={fill} />
          <path d="M7.4 13.6 Q8.2 11.4 10.4 10.8" stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.5" />
        </>
      )}
    </MiniIcon>
  );
}

/** Scalloped promo badge outline (12 bumps), centered on the 24 grid. */
const SCALLOP = (() => {
  const bumps = 12;
  const points: string[] = [];
  for (let i = 0; i < bumps * 2; i++) {
    const r = i % 2 === 0 ? 9.6 : 8.1;
    const a = (Math.PI * i) / bumps - Math.PI / 2;
    points.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${points.join(" L")} Z`;
})();

/** Discount: a scalloped promo badge with a percent sign. */
export function DiscountMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-discount">
      {(fill) => (
        <>
          {/* same-fill stroke rounds off the scallop points */}
          <path d={SCALLOP} fill={fill} stroke={fill} strokeWidth="1.6" />
          <path d="M9.4 14.6 L14.6 9.4" stroke={WHITE} strokeWidth="1.6" />
          <circle cx="9.7" cy="9.7" r="1.3" fill={WHITE} />
          <circle cx="14.3" cy="14.3" r="1.3" fill={WHITE} />
        </>
      )}
    </MiniIcon>
  );
}

/** Other / custom amount: a calculator. */
export function OtherCostMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-other-cost">
      {(fill) => (
        <>
          <rect x="5" y="2.75" width="14" height="18.5" rx="3" fill={fill} />
          <rect x="7.75" y="5.5" width="8.5" height="3.6" rx="1" fill={WHITE} fillOpacity="0.92" />
          {[
            [9, 12.75],
            [12, 12.75],
            [15, 12.75],
            [9, 16.5],
            [12, 16.5],
            [15, 16.5],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.05" fill={WHITE} fillOpacity="0.9" />
          ))}
        </>
      )}
    </MiniIcon>
  );
}

/** Scan with AI: a viewfinder with scan corners and an AI sparkle. */
export function ScanAiMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-scan-ai">
      {(fill) => (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" fill={fill} />
          {/* scan corners */}
          <g stroke={WHITE} strokeWidth="1.5" strokeOpacity="0.85">
            <path d="M6.75 9 V7.75 Q6.75 6.75 7.75 6.75 H9" />
            <path d="M15 6.75 H16.25 Q17.25 6.75 17.25 7.75 V9" />
            <path d="M17.25 15 V16.25 Q17.25 17.25 16.25 17.25 H15" />
            <path d="M9 17.25 H7.75 Q6.75 17.25 6.75 16.25 V15" />
          </g>
          {/* AI sparkle */}
          <path d="M12 8.25 Q12.45 11.55 15.75 12 Q12.45 12.45 12 15.75 Q11.55 12.45 8.25 12 Q11.55 11.55 12 8.25 Z" fill={WHITE} />
        </>
      )}
    </MiniIcon>
  );
}

/** Manual input: a clipboard with filled-in rows. */
export function ManualInputMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-manual-input">
      {(fill) => (
        <>
          <rect x="4.5" y="4.25" width="15" height="17.25" rx="3" fill={fill} />
          {/* clip: same gradient, separated from the board by a white gap */}
          <rect x="8.5" y="2.5" width="7" height="4" rx="1.6" fill={fill} stroke={WHITE} strokeWidth="1.4" />
          <g stroke={WHITE} strokeWidth="1.6">
            <path d="M8 10.75 H16" />
            <path d="M8 14.25 H14" strokeOpacity="0.8" />
            <path d="M8 17.75 H12" strokeOpacity="0.8" />
          </g>
        </>
      )}
    </MiniIcon>
  );
}

/** Email: an envelope with its flap. */
export function EmailMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-email">
      {(fill) => (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="3" fill={fill} />
          <path d="M5.75 8.5 L12 13 L18.25 8.5" stroke={WHITE} strokeWidth="1.7" />
          <path d="M6 16 H9" stroke={WHITE} strokeOpacity="0.7" strokeWidth="1.5" />
        </>
      )}
    </MiniIcon>
  );
}

/** Friends: two people; the one behind is lighter, the front one is set apart by a white gap. */
export function FriendsMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-friends">
      {(fill) => (
        <>
          {/* back person: lighter tone for depth */}
          <g fillOpacity="0.55">
            <circle cx="16.6" cy="7.6" r="3.1" fill={fill} />
            <path d="M12.6 19.4 V17.6 Q12.6 12.9 16.6 12.9 Q20.6 12.9 20.6 17.6 V19.4 Q20.6 20 20 20 H13.2 Q12.6 20 12.6 19.4 Z" fill={fill} />
          </g>
          {/* front person */}
          <circle cx="9" cy="8.4" r="3.7" fill={fill} stroke={WHITE} strokeWidth="1.5" />
          <path
            d="M3 20.1 V18.6 Q3 13.4 9 13.4 Q15 13.4 15 18.6 V20.1 Q15 20.85 14.25 20.85 H3.75 Q3 20.85 3 20.1 Z"
            fill={fill}
            stroke={WHITE}
            strokeWidth="1.5"
          />
          {/* little highlight on the front head */}
          <path d="M7.4 6.9 Q8 6.1 9 6" stroke={WHITE} strokeOpacity="0.7" strokeWidth="1.1" />
        </>
      )}
    </MiniIcon>
  );
}

/** Check: a solid circle with a white tick (done, success, included). */
export function CheckMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-check">
      {(fill) => (
        <>
          <circle cx="12" cy="12" r="10" fill={fill} />
          <path d="M7.4 12.4 L10.5 15.4 L16.6 8.9" stroke={WHITE} strokeWidth="2.3" />
        </>
      )}
    </MiniIcon>
  );
}

/** Wallet: a wallet with its flap and clasp (payment method, where money goes). */
export function WalletMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-wallet">
      {(fill) => (
        <>
          {/* flap behind the body, lighter for depth */}
          <path d="M5 7 L15.4 3.4 Q17 2.9 17.5 4.5 L18.3 7 Z" fill={fill} fillOpacity="0.55" />
          <rect x="2.5" y="6.5" width="19" height="13.5" rx="3" fill={fill} />
          {/* clasp */}
          <rect x="14.5" y="11" width="7" height="5" rx="2.5" fill={WHITE} fillOpacity="0.92" />
          <circle cx="17" cy="13.5" r="1.15" fill={fill} />
          <path d="M5.5 10 H10" stroke={WHITE} strokeOpacity="0.7" strokeWidth="1.5" />
        </>
      )}
    </MiniIcon>
  );
}

/** All features: a 2x2 grid of feature tiles, the last one carries a "see more" arrow. */
export function AllFeaturesMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-all-features">
      {(fill) => (
        <>
          <rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2.6" fill={fill} />
          <rect x="13" y="2.5" width="8.5" height="8.5" rx="2.6" fill={fill} fillOpacity="0.55" />
          <rect x="2.5" y="13" width="8.5" height="8.5" rx="2.6" fill={fill} fillOpacity="0.55" />
          <rect x="13" y="13" width="8.5" height="8.5" rx="2.6" fill={fill} />
          {/* "see all" arrow on the last tile */}
          <path d="M15.4 17.25 H19 M17.4 15.6 L19.05 17.25 L17.4 18.9" stroke={WHITE} strokeWidth="1.6" />
          {/* glint on the first tile */}
          <circle cx="5.3" cy="5.3" r="1.05" fill={WHITE} fillOpacity="0.85" />
        </>
      )}
    </MiniIcon>
  );
}

const VIP_RIM =
  "M5.6 3.3 H18.4 Q19.4 3.3 20 4.1 L22 7.2 Q22.6 8.2 22 9.2 Q19.2 15 15 19 Q12 21.6 9 19 Q4.8 15 2 9.2 Q1.4 8.2 2 7.2 L4 4.1 Q4.6 3.3 5.6 3.3 Z";
const VIP_FACE =
  "M7 5.2 H17 Q17.8 5.2 18.3 5.9 L19.6 7.9 Q20 8.6 19.6 9.3 Q17.3 14 14 17.1 Q12 18.9 10 17.1 Q6.7 14 4.4 9.3 Q4 8.6 4.4 7.9 L5.7 5.9 Q6.2 5.2 7 5.2 Z";
const VIP_LETTERS =
  "M6 7.6 H7.4 L7.8 10.2 L8.2 7.6 H9.6 L8.6 12.2 H7 Z M10.2 7.6 H11.6 V12.2 H10.2 Z M12.2 7.6 H14.8 Q16.4 7.6 16.4 9.35 Q16.4 11.1 14.8 11.1 H13.6 V12.2 H12.2 Z M13.6 8.7 V10 H14.6 Q15.1 10 15.1 9.35 Q15.1 8.7 14.6 8.7 Z";
const sparkle = (cx: number, cy: number, r: number) => {
  const k = r * 0.14;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
};

/**
 * VIP: a rounded shield badge, royal rim around a glossy gold face with "VIP"
 * lettering. The one two-hue mini icon (royal + gold), on purpose: it is the
 * membership mark and mirrors the old icon-vip.png, so it does not use the
 * single-hue frame. Depth comes from flat layers, no filters or clipPaths:
 * a light bevel on the rim's inner edge, a deep-gold lip under the face, an
 * embossed shadow under the letters, a gloss band and two glints.
 */
export function VipMiniIcon({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["royal", "gold"] as const);
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-7 h-7 shrink-0", className)}
      // Decorative by default; pass `title` where the badge is the only label
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-icon="sb-mini-vip"
    >
      {g.defs}
      {/* rim: sides bow out and close in a wide, blunt round bottom */}
      <path d={VIP_RIM} fill={g.fill("royal")} />
      {/* bevel: the face outline stroked light; the face covers its inner half */}
      <path d={VIP_FACE} stroke={WHITE} strokeOpacity="0.45" strokeWidth="0.9" />
      {/* deep-gold lip: shows as a band along the bottom of the face */}
      <path d={VIP_FACE} fill={HUES.gold.to} />
      {/* gold face, squashed from its top edge so the lip peeks out below */}
      <path d={VIP_FACE} fill={g.fill("gold")} transform="translate(0 5.2) scale(1 0.955) translate(0 -5.2)" />
      {/* gloss: a soft white band under the top edge of the face */}
      <path
        d="M7 5.9 H17 Q17.6 5.9 18 6.5 L18.9 7.8 Q12 9.6 5.1 7.8 L6 6.5 Q6.4 5.9 7 5.9 Z"
        fill={WHITE}
        fillOpacity="0.55"
      />
      {/* side gloss: same idea as the top band, a soft white crescent hugging
          the face's right edge (inset 0.45), ~1 thick mid-way, tapered ends */}
      <path d="M17.77 11.7 Q16.34 14.02 14.61 15.86 Q14.74 12.82 17.77 11.7 Z" fill={WHITE} fillOpacity="0.35" />
      {/* VIP lettering: embossed shadow, then the letters in the rim's deep tone */}
      <g transform="translate(0.8 0.4)">
        <path fillRule="evenodd" fill={HUES.amber.to} fillOpacity="0.7" d={VIP_LETTERS} transform="translate(0.25 0.45)" />
        <path fillRule="evenodd" fill={HUES.royal.to} d={VIP_LETTERS} />
      </g>
      {/* glints: a big one on the top-left cut, a small one by the P's bowl */}
      <path d={sparkle(6, 4.4, 2)} fill={WHITE} />
      <path d={sparkle(18.2, 9.6, 1.15)} fill={WHITE} />
    </svg>
  );
}
