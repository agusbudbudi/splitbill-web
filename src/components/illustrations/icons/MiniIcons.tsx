import * as React from "react";
import { cn } from "@/lib/utils";
import { HUES, type HueName } from "../spot/tokens";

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
