"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PremiumBanner } from "@/components/subscription/PremiumBanner";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn, getAvatarUrl } from "@/lib/utils";

/** Who is signed in and their VIP status, on top of the member sidebar. */
export function SidebarProfileCard() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isVip = user?.subscriptionStatus === "active";
  const isActive = pathname === "/member/profile";

  return (
    <div className="space-y-1 rounded-sm border border-slate-200/80 bg-white p-2">
      <Link
        href="/member/profile"
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-sm p-2 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
          isActive ? "bg-primary/10" : "hover:bg-slate-50 active:bg-slate-100",
        )}
      >
        <span
          className={cn(
            "h-11 w-11 shrink-0 rounded-full",
            isVip ? "bg-gradient-gold p-0.5" : "border-2 border-primary/20",
          )}
        >
          <img
            src={getAvatarUrl(user)}
            alt=""
            className="h-full w-full rounded-full bg-slate-50 object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-foreground">{user?.name || "Tamu"}</span>
          {user?.email && <span className="block truncate text-xs text-muted-foreground">{user.email}</span>}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>

      <PremiumBanner
        status={(user?.subscriptionStatus as "active" | "expired" | "free") ?? "free"}
        soft
        compact
      />
    </div>
  );
}
