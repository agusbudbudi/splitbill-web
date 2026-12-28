"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackSplitBill } from "@/lib/gtag";

/**
 * "Split bill lagi?" promo at the end of a saved bill (detail page and the
 * desktop detail panel): compact brand-gradient card, the illustration pops
 * out above its top edge, one CTA. The copy and click handler can be swapped,
 * e.g. for the acquisition CTA shown to viewers of someone else's bill.
 */
interface SplitBillAgainBannerProps {
  className?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  /** Runs before navigating to /split-bill; defaults to the re-entry event */
  onClick?: () => void;
}

export const SplitBillAgainBanner = ({
  className,
  title = "Split bill lagi?",
  description = "Ada patungan lain? Bagi tagihannya sekarang, cuma beberapa langkah.",
  ctaLabel = "Mulai split bill",
  onClick,
}: SplitBillAgainBannerProps) => {
  const router = useRouter();
  return (
    // Top padding leaves room for the illustration that pops out of the card
    <div className={cn("pt-5 sm:pt-6", className)}>
      <button
        type="button"
        onClick={() => {
          if (onClick) onClick();
          else trackSplitBill.reEntry();
          router.push("/split-bill");
        }}
        className={cn(
          "group relative flex w-full items-center gap-3 rounded-md bg-brand-reversed py-4 pl-5 pr-[120px] text-left text-white cursor-pointer",
          "transition-transform active:scale-[0.99] motion-reduce:transition-none sm:gap-4 sm:py-4 sm:pl-[144px] sm:pr-5",
        )}
      >
        {/* Concentric rings rising from the bottom edge, centred under the
            illustration (right on mobile, left from sm), clipped to the card */}
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
          <span className="absolute bottom-0 -right-6 h-40 w-40 translate-y-1/2 rounded-full bg-white/10 sm:left-[-14px] sm:right-auto" />
          <span className="absolute bottom-0 right-0 h-28 w-28 translate-y-1/2 rounded-full bg-white/10 sm:left-[10px] sm:right-auto" />
        </span>

        <img
          src="/img/feature-splitbill-scan.png"
          alt=""
          className="pointer-events-none absolute bottom-1 right-1 z-10 h-[104px] w-[104px] object-contain drop-shadow-md transition-transform group-hover:-translate-y-1 group-hover:rotate-3 motion-reduce:transition-none sm:left-3 sm:right-auto sm:h-[108px] sm:w-[108px]"
        />

        <span className="relative z-10 min-w-0 flex-1">
          <span className="block text-base font-black leading-tight sm:text-lg">{title}</span>
          <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-white/85 sm:line-clamp-none sm:text-sm">
            {description}
          </span>
          {/* Mobile: CTA under the copy */}
          <span className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-primary shadow-sm sm:hidden">
            {ctaLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </span>

        {/* From sm: CTA on the right, so the wide card has no empty middle */}
        <span className="relative z-10 hidden h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold text-primary shadow-sm sm:inline-flex">
          {ctaLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </button>
    </div>
  );
};
