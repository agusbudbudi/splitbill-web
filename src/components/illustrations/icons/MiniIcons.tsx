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

/** Receipt items: a receipt with three item rows (bullet + name), a count of items. */
export function ReceiptItemsMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-receipt-items">
      {(fill) => (
        <>
          <path
            d="M7.75 3 H16.25 Q19 3 19 5.75 V20.5 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 V5.75 Q5 3 7.75 3 Z"
            fill={fill}
          />
          {[7.75, 11.25, 14.75].map((y) => (
            <React.Fragment key={y}>
              <circle cx="8.6" cy={y} r="1.05" fill={WHITE} />
              <path d={`M11 ${y} H15.6`} stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.5" />
            </React.Fragment>
          ))}
        </>
      )}
    </MiniIcon>
  );
}

/** Share: a picture card with a share arrow leaving its corner (send as image or link). */
export function ShareMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-share">
      {(fill) => (
        <>
          <rect x="2.5" y="4.5" width="16" height="16" rx="3.5" fill={fill} />
          {/* picture inside the card */}
          <path d="M5.5 17.25 L9 13 L11.5 15.5 L13 14 L15.5 17.25 Z" fill={WHITE} fillOpacity="0.9" />
          <circle cx="7.6" cy="9" r="1.35" fill={WHITE} fillOpacity="0.9" />
          {/* share arrow out of the top-right corner */}
          <circle cx="18" cy="6" r="4.75" fill={WHITE} />
          <circle cx="18" cy="6" r="3.6" fill={fill} />
          <path d="M16.4 7.6 L19.6 4.4 M17 4.4 H19.6 V7" stroke={WHITE} strokeWidth="1.3" />
        </>
      )}
    </MiniIcon>
  );
}

/** Copy: two stacked sheets, the front one with text rows (copy a number or text). */
export function CopyMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-copy">
      {(fill) => (
        <>
          {/* back sheet, faded */}
          <rect x="3" y="2.5" width="13" height="15" rx="3" fill={fill} fillOpacity="0.55" />
          {/* white gap so the front sheet reads as on top */}
          <rect x="6.75" y="5.75" width="15" height="17" rx="4" fill={WHITE} />
          <rect x="7.75" y="6.75" width="13" height="15" rx="3" fill={fill} />
          <path d="M10.75 11.25 H17.75 M10.75 14.5 H17.75" stroke={WHITE} strokeWidth="1.6" />
          <path d="M10.75 17.75 H14.5" stroke={WHITE} strokeOpacity="0.8" strokeWidth="1.6" />
        </>
      )}
    </MiniIcon>
  );
}

/** Trash: a bin with lid and handle, two white slats (delete). Use with hue "rose". */
export function TrashMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-trash">
      {(fill) => (
        <>
          <rect x="9.25" y="2.25" width="5.5" height="3.5" rx="1.4" fill={fill} />
          <rect x="3.75" y="4.75" width="16.5" height="3" rx="1.5" fill={fill} />
          <path d="M5.5 9.25 H18.5 L17.45 19.7 Q17.25 21.75 15.2 21.75 H8.8 Q6.75 21.75 6.55 19.7 Z" fill={fill} />
          <path d="M10.1 12.5 V18.25 M13.9 12.5 V18.25" stroke={WHITE} strokeWidth="1.6" />
          {/* small shine on the lid */}
          <path d="M6 6.25 H8" stroke={WHITE} strokeOpacity="0.7" strokeWidth="1.1" />
        </>
      )}
    </MiniIcon>
  );
}

/** Cloud save: a cloud with an upload arrow (keep data in the account, not just this device). */
export function CloudSaveMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-cloud-save">
      {(fill) => (
        <>
          <path
            d="M7 19.5 H17.25 A4.75 4.75 0 0 0 18.1 10.08 A6.25 6.25 0 0 0 6.1 11.1 A4.25 4.25 0 0 0 7 19.5 Z"
            fill={fill}
          />
          <path d="M12 17 V11.6 M9.6 13.8 L12 11.4 L14.4 13.8" stroke={WHITE} strokeWidth="1.8" />
        </>
      )}
    </MiniIcon>
  );
}

/** Transfer: two opposite arrows in a rounded tile (who sends money to whom). */
export function TransferMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-transfer">
      {(fill) => (
        <>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill={fill} />
          <path d="M7 9.25 H16.5 M13.75 6.5 L16.5 9.25 L13.75 12" stroke={WHITE} strokeWidth="1.8" />
          <path d="M17 14.75 H7.5 M10.25 12 L7.5 14.75 L10.25 17.5" stroke={WHITE} strokeOpacity="0.75" strokeWidth="1.8" />
        </>
      )}
    </MiniIcon>
  );
}

/** Payment status: a clipboard with two ticked rows (track who already paid). */
export function PaymentStatusMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-payment-status">
      {(fill) => (
        <>
          <rect x="4" y="3.5" width="16" height="18" rx="3.5" fill={fill} />
          <rect x="8.5" y="2" width="7" height="3.5" rx="1.5" fill={WHITE} fillOpacity="0.92" />
          <path d="M7.4 10.4 L8.7 11.7 L11 9.4" stroke={WHITE} strokeWidth="1.6" />
          <path d="M13 10.6 H16.6" stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.5" />
          <path d="M7.4 15.6 L8.7 16.9 L11 14.6" stroke={WHITE} strokeWidth="1.6" />
          <path d="M13 15.8 H16.6" stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.5" />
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

/**
 * Goal: a dartboard with an arrow in the bullseye. The shaft is white over the
 * board; the fletching sticks out past the rim in the hue, so the silhouette
 * still reads as one shape.
 */
export function GoalMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-goal">
      {(fill) => (
        <>
          <circle cx="10.5" cy="13.5" r="8.5" fill={fill} />
          <circle cx="10.5" cy="13.5" r="4.9" stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.6" />
          <circle cx="10.5" cy="13.5" r="1.6" fill={WHITE} />
          {/* shaft from the bullseye to the rim */}
          <path d="M10.5 13.5 L16.4 7.6" stroke={WHITE} strokeWidth="1.7" />
          {/* fletching past the rim */}
          <path d="M16 8 L16.9 3.3 L18.6 5.4 L20.7 7.1 Z" fill={fill} />
          {/* gloss on the board */}
          <path d="M5.2 10.6 Q6.2 8.2 8.6 7.3" stroke={WHITE} strokeOpacity="0.55" strokeWidth="1.4" />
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

/*
 * Bottom nav icons. Same family as the mini icons; a nav item renders them
 * with hue "blue" when active and "slate" when inactive.
 */

/** Nav Home: a house with a rounded roof and a white door. */
export function NavHomeMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-nav-home">
      {(fill) => (
        <>
          <path
            d="M10.6 3.6 Q12 2.5 13.4 3.6 L20.1 9 Q21 9.7 21 10.9 V18.4 Q21 21 18.4 21 H5.6 Q3 21 3 18.4 V10.9 Q3 9.7 3.9 9 Z"
            fill={fill}
          />
          <rect x="9.6" y="13.6" width="4.8" height="7.4" rx="2.1" fill={WHITE} />
          <path d="M6.6 10.8 L8.6 9.2" stroke={WHITE} strokeOpacity="0.8" strokeWidth="1.5" />
        </>
      )}
    </MiniIcon>
  );
}

/** Nav Split Bill: a whole receipt with a white three-stroke lightning tear down the middle. */
export function NavSplitBillMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-nav-split-bill">
      {(fill) => (
        <>
          <path
            d="M7.75 3 H16.25 Q19 3 19 5.75 V20.5 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 l-1.75 -1.6 l-1.75 1.6 V5.75 Q5 3 7.75 3 Z"
            fill={fill}
          />
          <path d="M13.6 5.75 L10.7 11.4 H13.3 L10.4 17.25" stroke={WHITE} strokeWidth="1.8" />
        </>
      )}
    </MiniIcon>
  );
}

/** Nav Invoice: a document with a folded corner and two text lines. */
export function NavInvoiceMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-nav-invoice">
      {(fill) => (
        <>
          <path
            d="M7.6 3 H13.6 Q14.4 3 15 3.6 L18.4 7 Q19 7.6 19 8.4 V18.4 Q19 21 16.4 21 H7.6 Q5 21 5 18.4 V5.6 Q5 3 7.6 3 Z"
            fill={fill}
          />
          <path d="M14 3.3 V6.6 Q14 8 15.4 8 H18.7 Z" fill={WHITE} fillOpacity="0.55" />
          <path d="M8.5 12.25 H15.5" stroke={WHITE} strokeWidth="1.6" />
          <path d="M8.5 16 H12.5" stroke={WHITE} strokeOpacity="0.8" strokeWidth="1.6" />
        </>
      )}
    </MiniIcon>
  );
}

/** Nav Aktivitas: a clock face with white hands and a small sheen. */
export function NavActivityMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-nav-activity">
      {(fill) => (
        <>
          <circle cx="12" cy="12" r="9" fill={fill} />
          <path d="M12 7.5 V12 L15 13.9" stroke={WHITE} strokeWidth="1.8" />
          <path d="M6.6 9.4 Q7.4 7.6 9 6.7" stroke={WHITE} strokeOpacity="0.8" strokeWidth="1.5" />
        </>
      )}
    </MiniIcon>
  );
}

/**
 * Nav Scan: a receipt inside four scan corner brackets. `onColor` draws it
 * white (rows in the hue's deep tone) for the colored scan button in the
 * middle of the bottom nav.
 */
export function NavScanMiniIcon({ onColor = false, ...props }: MiniIconProps & { onColor?: boolean }) {
  const deep = HUES[props.hue ?? "blue"].to;
  return (
    <MiniIcon {...props} iconId="sb-mini-nav-scan">
      {(fill) => {
        const body = onColor ? WHITE : fill;
        const row = onColor ? deep : WHITE;
        return (
          <>
            <path
              d="M3.25 8 V5.75 Q3.25 3.25 5.75 3.25 H8 M16 3.25 H18.25 Q20.75 3.25 20.75 5.75 V8 M20.75 16 V18.25 Q20.75 20.75 18.25 20.75 H16 M8 20.75 H5.75 Q3.25 20.75 3.25 18.25 V16"
              stroke={body}
              strokeWidth="2"
            />
            <path
              d="M9.1 6.5 H14.9 Q16.5 6.5 16.5 8.1 V17.6 l-1.5 -1.1 l-1.5 1.1 l-1.5 -1.1 l-1.5 1.1 l-1.5 -1.1 l-1.5 1.1 V8.1 Q7.5 6.5 9.1 6.5 Z"
              fill={body}
            />
            <path d="M9.75 10 H14.25" stroke={row} strokeWidth="1.5" />
            <path d="M9.75 13 H12.75" stroke={row} strokeOpacity="0.8" strokeWidth="1.5" />
          </>
        );
      }}
    </MiniIcon>
  );
}

/** Split later: a receipt with a clock badge in its corner (save now, split later). */
export function SplitLaterMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-split-later">
      {(fill) => (
        <>
          <path
            d="M5.75 2.5 H13.25 Q15.75 2.5 15.75 5 V10.2 A7 7 0 0 0 10.4 19.2 l-0.65 0.55 l-1.5 -1.4 l-1.5 1.4 l-1.5 -1.4 l-1.55 1.4 V5 Q3.5 2.5 5.75 2.5 Z"
            fill={fill}
            fillOpacity="0.6"
          />
          <path d="M6.5 6.75 H12.5 M6.5 10 H10.5" stroke={WHITE} strokeWidth="1.5" />
          <circle cx="16.25" cy="16.25" r="6.25" fill={fill} />
          <path d="M16.25 13 V16.25 L18.4 17.6" stroke={WHITE} strokeWidth="1.7" />
        </>
      )}
    </MiniIcon>
  );
}

/** Gift: a box with its lid, ribbon and bow (reward, bonus). */
export function GiftMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-gift">
      {(fill) => (
        <>
          {/* bow */}
          <path
            d="M12 7.2 C10.8 3.6 6.4 2.4 6.4 5.2 C6.4 7.2 9.6 7.2 12 7.2 C14.4 7.2 17.6 7.2 17.6 5.2 C17.6 2.4 13.2 3.6 12 7.2 Z"
            stroke={fill}
            strokeWidth="2"
          />
          {/* box: lighter tone, so the lid reads as a separate piece */}
          <path d="M4.4 12 H19.6 V18.4 Q19.6 21 17 21 H7 Q4.4 21 4.4 18.4 Z" fill={fill} fillOpacity="0.75" />
          <rect x="2.75" y="7" width="18.5" height="5.25" rx="1.6" fill={fill} />
          <path d="M12 7.6 V20.4" stroke={WHITE} strokeWidth="2" strokeLinecap="butt" />
        </>
      )}
    </MiniIcon>
  );
}

/** Help: a speech bubble with a question mark (FAQ, support). */
export function HelpMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-help">
      {(fill) => (
        <>
          <path
            d="M12 2.5 Q21.5 2.5 21.5 10.75 Q21.5 19 12 19 Q10.9 19 9.9 18.85 L6.3 21.2 Q5.4 21.7 5.4 20.7 V17 Q2.5 14.8 2.5 10.75 Q2.5 2.5 12 2.5 Z"
            fill={fill}
          />
          <path d="M9.3 8.6 Q9.3 6.1 12 6.1 Q14.7 6.1 14.7 8.5 Q14.7 10.2 12 11.4 V12.2" stroke={WHITE} strokeWidth="1.9" />
          <circle cx="12" cy="15.3" r="1.2" fill={WHITE} />
        </>
      )}
    </MiniIcon>
  );
}

/** Padlock: something not unlocked yet (level, benefit). */
export function LockMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon hue="amber" {...props} iconId="sb-mini-lock">
      {(fill) => (
        <>
          {/* shackle: lighter tone, so the body reads as a separate piece */}
          <path d="M7.5 11 V7.75 Q7.5 3.25 12 3.25 Q16.5 3.25 16.5 7.75 V11" stroke={fill} strokeOpacity="0.75" strokeWidth="2.4" />
          <rect x="3.75" y="9.75" width="16.5" height="11.5" rx="3.25" fill={fill} />
          <circle cx="12" cy="14.4" r="1.7" fill={WHITE} />
          <path d="M12 15 V17.6" stroke={WHITE} strokeWidth="1.8" />
        </>
      )}
    </MiniIcon>
  );
}

/** Star: ratings, reviews, feedback. */
export function StarMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-star">
      {(fill) => (
        <>
          <path
            d="M12 3.4 L14.6 8.7 L20.5 9.55 L16.25 13.7 L17.25 19.55 L12 16.8 L6.75 19.55 L7.75 13.7 L3.5 9.55 L9.4 8.7 Z"
            fill={fill}
            stroke={fill}
            strokeWidth="2"
          />
          <path d="M8.2 11 L10.6 10.6 L11.7 8.4" stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.6" />
        </>
      )}
    </MiniIcon>
  );
}

/** Heart: supporting or donating to the app. */
export function HeartMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-heart">
      {(fill) => (
        <>
          <path
            d="M12 20.75 Q2.5 14.9 2.5 9 Q2.5 3.5 7.5 3.5 Q10.6 3.5 12 6.3 Q13.4 3.5 16.5 3.5 Q21.5 3.5 21.5 9 Q21.5 14.9 12 20.75 Z"
            fill={fill}
          />
          <path d="M5.75 9.5 Q5.75 6.75 8 6.75" stroke={WHITE} strokeOpacity="0.85" strokeWidth="1.7" />
        </>
      )}
    </MiniIcon>
  );
}

/** Shopping bag: orders and purchases. */
export function OrderMiniIcon(props: MiniIconProps) {
  return (
    <MiniIcon {...props} iconId="sb-mini-order">
      {(fill) => (
        <>
          <path d="M8 8.5 V6.75 Q8 2.75 12 2.75 Q16 2.75 16 6.75 V8.5" stroke={fill} strokeWidth="2" />
          <path
            d="M6.3 7.25 H17.7 Q19.5 7.25 19.7 9.05 L20.6 18.4 Q20.85 21.25 18 21.25 H6 Q3.15 21.25 3.4 18.4 L4.3 9.05 Q4.5 7.25 6.3 7.25 Z"
            fill={fill}
          />
          <path d="M8.75 11 Q8.75 14.5 12 14.5 Q15.25 14.5 15.25 11" stroke={WHITE} strokeWidth="1.8" />
        </>
      )}
    </MiniIcon>
  );
}
