import React from "react";
import { ScanAiMiniIcon } from "@/components/illustrations/icons/MiniIcons";

/** "Why Scan AI" note shown under the scan quota cards. */
export const AIScanBenefits = () => (
  <div className="flex items-start gap-3 rounded-sm bg-primary/5 p-4">
    <ScanAiMiniIcon className="h-10 w-10" hue="violet" />
    <div className="min-w-0">
      <p className="text-sm font-bold text-foreground">Kelebihan Scan AI</p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
        Item, harga, sampai pajak langsung terbaca dari foto struk. Gak perlu ketik satu-satu.
      </p>
    </div>
  </div>
);
