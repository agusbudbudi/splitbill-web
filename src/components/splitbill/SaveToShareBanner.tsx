"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { ShareMiniIcon } from "@/components/illustrations/icons/MiniIcons";

/**
 * Compact highlighted strip that sits flush on top of the step 4 "Simpan &
 * bagikan" CTA: says what saving unlocks (share as image or link). Full bleed
 * on mobile (cancels the footer's side padding and top padding), a rounded
 * block on larger screens.
 */
export const SaveToShareBanner = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "mb-3 flex items-center gap-3 bg-gradient-to-r from-emerald-100 via-emerald-50 to-teal-50 px-4 py-2.5",
      "max-sm:-mx-4 max-sm:-mt-3 sm:rounded-md",
      className,
    )}
  >
    <ShareMiniIcon className="h-8 w-8" hue="green" />
    <div className="min-w-0">
      <p className="text-sm font-bold leading-snug text-emerald-950">Simpan, lalu bagikan</p>
      <p className="text-xs leading-snug text-emerald-900/70">
        Rincian bisa dikirim ke teman sebagai gambar atau link.
      </p>
    </div>
  </div>
);
