"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";

type SubscriptionStatus = "active" | "expired" | "free";

interface PremiumBannerProps {
  status?: SubscriptionStatus;
  className?: string;
  /** When true, renders flush inside a parent card (no gradient border wrapper) */
  embedded?: boolean;
  href?: string;
  /** Quiet gray row without the gradient border, for next to something that should stand out more */
  soft?: boolean;
  /** Smaller icon/text/padding, for tight spaces like a sidebar */
  compact?: boolean;
  onClick?: () => void;
}

const BANNER_CONFIG: Record<
  SubscriptionStatus,
  { title: string; subtitle: string }
> = {
  active: {
    title: "VIP aktif",
    subtitle: "Bebas scan struk AI tanpa batas",
  },
  expired: {
    title: "Masa VIP berakhir",
    subtitle: "Perpanjang biar scan AI tetap jalan",
  },
  free: {
    title: "Upgrade ke VIP",
    subtitle: "Scan tanpa batas, tanpa iklan",
  },
};

export function PremiumBanner({
  status = "free",
  className,
  embedded = false,
  soft = false,
  href = "/member/membership",
  compact = false,
  onClick,
}: PremiumBannerProps) {
  const config = BANNER_CONFIG[status];

  const inner = (
    <Link
      href={href}
      onClick={onClick}
      className="block rounded-sm focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div
        className={cn(
          "flex items-center justify-between transition-colors cursor-pointer",
          soft ? "rounded-sm bg-slate-50 hover:bg-slate-100 active:bg-slate-100" : "hover:bg-slate-50",
          compact ? "gap-2 px-2.5 py-2" : soft ? "gap-3 p-3" : "gap-3 px-3 py-2",
        )}
      >
        {/* Icon + Text */}
        <div className={cn("flex items-center min-w-0", compact ? "gap-2" : soft ? "gap-3" : "gap-2.5")}>
          <VipMiniIcon className={compact ? "w-[30px] h-[30px]" : soft ? "w-8 h-8" : "w-10 h-10"} />
          <div className="min-w-0">
            <p className={cn("font-bold text-foreground truncate", compact ? "text-xs" : "text-sm")}>
              {config.title}
            </p>
            <p className={cn("text-muted-foreground truncate", compact ? "text-[11px] leading-tight" : "text-xs")}>
              {config.subtitle}
            </p>
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight className={cn("text-muted-foreground shrink-0", compact ? "w-3.5 h-3.5" : "w-4 h-4")} />
      </div>
    </Link>
  );

  if (soft) return <div className={className}>{inner}</div>;

  if (embedded) {
    return (
      <div className={cn("bg-gradient-to-r from-primary to-violet-600 p-[1.5px]", compact ? "mx-2 mb-2 rounded-xs" : "mx-4 mb-4 rounded-sm", className)}>
        <div className={`bg-white overflow-hidden ${compact ? "rounded-[9px]" : "rounded-[11px]"}`}>
          {inner}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-r from-primary to-violet-600 p-[1.5px] rounded-xl ${className ?? ""}`}>
      <Card className="relative overflow-hidden bg-white rounded-[11px] border-0 shadow-none">
        {inner}
      </Card>
    </div>
  );
}
