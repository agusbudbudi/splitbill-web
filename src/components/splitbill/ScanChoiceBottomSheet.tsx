"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { cn } from "@/lib/utils";
import {
  NavScanMiniIcon,
  SplitLaterMiniIcon,
} from "@/components/illustrations/icons/MiniIcons";

interface ScanChoiceBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNow: () => void;
  onSelectLater: () => void;
}

const OPTIONS = [
  {
    key: "now" as const,
    icon: <NavScanMiniIcon hue="blue" className="h-9 w-9" />,
    title: "Split sekarang",
    subtitle: "Foto struknya, langsung bagi bareng teman",
    chip: "Paling cepat",
  },
  {
    key: "later" as const,
    icon: <SplitLaterMiniIcon hue="amber" className="h-9 w-9" />,
    title: "Simpan, split nanti",
    subtitle: "Foto struk sekarang, bagi tagihannya kapan aja",
    chip: null,
  },
];

/** "Mau split gimana?": the bottom nav scan button's choice sheet. */
export const ScanChoiceBottomSheet = ({
  isOpen,
  onClose,
  onSelectNow,
  onSelectLater,
}: ScanChoiceBottomSheetProps) => {
  const handleSelect = (key: "now" | "later") => {
    onClose();
    if (key === "now") onSelectNow();
    else onSelectLater();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Mau split gimana?"
      showBackButton={false}
    >
      <div className="space-y-2.5 pb-2">
        {OPTIONS.map(({ key, icon, title, subtitle, chip }) => (
          <button
            key={key}
            type="button"
            onClick={() => handleSelect(key)}
            className={cn(
              "flex w-full items-center gap-3.5 rounded-md border border-slate-200/80 bg-white px-4 py-3.5 text-left cursor-pointer",
              "transition-colors hover:bg-slate-50 active:bg-slate-100",
            )}
          >
            {icon}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-sm font-bold text-foreground">{title}</p>
                {chip && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    {chip}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/50" />
          </button>
        ))}
      </div>
    </BottomSheet>
  );
};
