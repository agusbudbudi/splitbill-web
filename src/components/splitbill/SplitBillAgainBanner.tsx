"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackSplitBill } from "@/lib/gtag";

/**
 * "Split bill lagi?" promo at the end of a saved bill (detail page and the
 * desktop detail panel): brand gradient, illustration on the right, one CTA.
 * The copy and click handler can be swapped, e.g. for the acquisition CTA
 * shown to viewers of someone else's bill.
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
    <button
      type="button"
      onClick={() => {
        if (onClick) onClick();
        else trackSplitBill.reEntry();
        router.push("/split-bill");
      }}
      className={cn(
        "group relative flex w-full items-center gap-3 overflow-hidden rounded-md bg-brand-reversed p-4 text-left text-white transition-transform active:scale-[0.99] cursor-pointer",
        className,
      )}
    >
      <span className="relative z-10 min-w-0 flex-1 space-y-1">
        <span className="block text-lg font-black leading-tight">{title}</span>
        <span className="block max-w-[220px] text-xs text-white/85">
          {description}
        </span>
        <span className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-primary">
          {ctaLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
      <img
        src="/img/feature-splitbill-scan.png"
        alt=""
        className="h-24 w-24 shrink-0 object-contain drop-shadow-sm transition-transform group-hover:rotate-3 group-hover:scale-105"
      />
    </button>
  );
};
