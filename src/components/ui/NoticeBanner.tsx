"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A row-style notice with a colored left bar, no outer border, and one action.
 * Used for "something still needs your attention here" moments in the wizard
 * (e.g. not enough friends, items nobody is splitting yet).
 *
 * Two ways to act:
 * - `onClick`: the whole banner is the button (good for "go there" links).
 * - `onAction`: only the pill button acts (good for "do it for me" actions).
 */
type NoticeBannerTone = "warning";

/**
 * Amber fill plus a 4px amber bar on the leading edge (a pseudo-element, so it
 * never shifts layout). Also used for incomplete item rows, so both stay in
 * sync. Needs a positioned parent: add `relative`.
 */
export const WARNING_SURFACE_CLASS =
  "bg-amber-100/70 max-sm:bg-amber-100/70 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-amber-400 before:content-['']";

interface NoticeBannerProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Leading icon or mini illustration */
  icon?: React.ReactNode;
  /** Text inside the white pill on the right */
  actionLabel: string;
  /** Show a chevron after the action label (use for navigation) */
  actionChevron?: boolean;
  /** Whole banner is clickable */
  onClick?: () => void;
  /** Only the pill is clickable */
  onAction?: () => void;
  tone?: NoticeBannerTone;
  /** Stretch edge to edge on phones, like full-bleed list rows */
  fullBleedOnMobile?: boolean;
  className?: string;
}

const TONES: Record<
  NoticeBannerTone,
  { container: string; title: string; description: string; pill: string; hover: string; focus: string }
> = {
  warning: {
    container: WARNING_SURFACE_CLASS,
    title: "text-amber-900",
    description: "text-amber-800/80",
    pill: "bg-white text-amber-800 hover:bg-amber-50",
    hover: "hover:bg-amber-100",
    focus: "focus-visible:outline-amber-500",
  },
};

export const NoticeBanner = ({
  title,
  description,
  icon,
  actionLabel,
  actionChevron = false,
  onClick,
  onAction,
  tone = "warning",
  fullBleedOnMobile = false,
  className,
}: NoticeBannerProps) => {
  const t = TONES[tone];
  const wholeClickable = !!onClick;

  const content = (
    <>
      {icon && <span className="flex shrink-0 items-center">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cn("block text-sm font-bold", t.title)}>{title}</span>
        {description && <span className={cn("mt-0.5 block text-xs", t.description)}>{description}</span>}
      </span>
      {/* Whole banner clickable, or no handler at all: the pill is just a label */}
      {wholeClickable || !onAction ? (
        <span className={cn("flex h-8 shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-3 text-xs font-bold", t.pill)}>
          {actionLabel}
          {actionChevron && <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      ) : (
        <button
          type="button"
          onClick={onAction}
          className={cn(
            "flex h-8 shrink-0 cursor-pointer items-center gap-0.5 whitespace-nowrap rounded-full px-3 text-xs font-bold transition-all active:scale-95",
            t.pill,
          )}
        >
          {actionLabel}
          {actionChevron && <ChevronRight className="h-3.5 w-3.5" />}
        </button>
      )}
    </>
  );

  const base = cn(
    "relative flex w-full items-center gap-3 overflow-hidden px-4 py-3 text-left animate-in fade-in duration-300",
    t.container,
    fullBleedOnMobile && "max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:rounded-none",
    className,
  );

  if (wholeClickable) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          base,
          "cursor-pointer transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2",
          t.hover,
          t.focus,
        )}
      >
        {content}
      </button>
    );
  }

  return <div className={base}>{content}</div>;
};
