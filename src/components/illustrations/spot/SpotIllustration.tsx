import * as React from "react";
import { cn } from "@/lib/utils";
import { SPOT } from "./tokens";

interface SpotIllustrationProps {
  /** Rendered size utility, e.g. "w-24 h-24". Defaults to 96px. */
  className?: string;
  /** Accessible label; omit for decorative use (the usual case next to text). */
  title?: string;
  /** Unique library id (see registry.tsx), rendered as data-icon. */
  iconId: string;
  children: React.ReactNode;
}

/**
 * Frame shared by every spot illustration: the 120 x 120 canvas and its a11y
 * wiring. No backdrop disc, no ground shadow: the subject stands on its own.
 * See .claude/skills/splitbill-spot-illustration/SKILL.md for the rules.
 */
export function SpotIllustration({ className, title, iconId, children }: SpotIllustrationProps) {
  return (
    <svg
      viewBox={`0 0 ${SPOT.size} ${SPOT.size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-24 h-24 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      data-icon={iconId}
    >
      {children}
    </svg>
  );
}
