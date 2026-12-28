"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { CloudSaveMiniIcon } from "@/components/illustrations/icons/MiniIcons";

interface SecureDraftBannerProps {
  className?: string;
}

/**
 * Guest-only strip on top of the summary card: the bill lives only in this
 * browser until it is saved to an account. Corners come from the parent card
 * (overflow-hidden), so it stays square when the card is full width on mobile.
 * Info only: saving happens through the footer "Simpan & bagikan" CTA.
 */
export const SecureDraftBanner = ({ className }: SecureDraftBannerProps) => {
  return (
    <div
      className={cn(
        "flex items-center gap-3 bg-gradient-to-r from-amber-100 via-amber-50 to-orange-50 px-4 py-3",
        className,
      )}
    >
      <CloudSaveMiniIcon className="h-8 w-8" hue="amber" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-snug text-amber-950">Belum tersimpan</p>
        <p className="text-xs leading-snug text-amber-900/70">
          Cuma ada di browser ini. Simpan ke akun biar gak hilang.
        </p>
      </div>
    </div>
  );
};
