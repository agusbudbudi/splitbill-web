"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

/**
 * Native-app style sections for mobile.
 *
 * Inside a <FlatSectionsProvider>, below the `sm` breakpoint every SectionCard
 * (and every block using FLAT_BLOCK) drops its radius, border and shadow and
 * bleeds to the screen edges, so the page reads as white sections divided by
 * thick gray separators instead of floating cards. From `sm` up, and anywhere
 * outside the provider, they render as ordinary cards.
 *
 * The provider's container must give its content `px-4` (the sections cancel
 * it with `-mx-4`) and a gray backdrop (FLAT_BACKDROP) so the gaps show.
 */
const FlatSectionsContext = React.createContext(false);

export function FlatSectionsProvider({ children }: { children: React.ReactNode }) {
  return <FlatSectionsContext.Provider value>{children}</FlatSectionsContext.Provider>;
}

export const useFlatSections = () => React.useContext(FlatSectionsContext);

/** Gray page backdrop that shows between flat sections on mobile. */
export const FLAT_BACKDROP = "max-sm:bg-slate-100";

/** Turns a Card into a full-bleed section on mobile. */
const FLAT_CARD = "max-sm:-mx-4 max-sm:rounded-none max-sm:border-0 max-sm:shadow-none max-sm:bg-white";

/** Turns a plain (non-card) block into a full-bleed white section on mobile. */
export const FLAT_BLOCK = "max-sm:-mx-4 max-sm:bg-white max-sm:p-4";

/** Gap between sections: a thin separator on mobile, the usual spacing above. */
export const FLAT_GAP = "max-sm:space-y-2";

/**
 * For panels inside the member layout, whose container already adds px-4/py-4:
 * on mobile, bleeds the gray backdrop to the screen edges and gives the content
 * back the px-4 that flat sections cancel. At least as tall as the space between
 * header and bottom nav, and no taller, so a short page doesn't scroll.
 */
export const MEMBER_PANEL_BLEED = cn(
  "max-sm:w-auto max-sm:-mx-4 max-sm:-mt-4 max-sm:-mb-8 max-sm:px-4 max-sm:pt-3 max-sm:pb-7 max-sm:min-h-[calc(100dvh-var(--member-header-h)-var(--member-banner-h)-var(--member-nav-h))]",
  FLAT_BACKDROP,
);

export const SectionCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const flat = useFlatSections();
  // Flat defaults first, so a consumer class (e.g. an amber fill) still wins.
  return <Card ref={ref} className={cn(flat && FLAT_CARD, className)} {...props} />;
});
SectionCard.displayName = "SectionCard";
