"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useMyLevel } from "@/hooks/useMyLevel";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  FriendsMiniIcon,
  NavSplitBillMiniIcon,
  WalletMiniIcon,
} from "@/components/illustrations/icons/MiniIcons";
import { cn, formatCompactIDR } from "@/lib/utils";

const GREETINGS_BY_HOUR: [maxHour: number, word: string][] = [
  [10, "Pagi"],
  [15, "Siang"],
  [18, "Sore"],
  [24, "Malam"],
];

const METRIC_CLASS = "flex items-center justify-center gap-2 px-2 py-3";

interface HomeHeroProps {
  /** No split bill yet: invites to make the first one, without the summary strip. */
  isNewUser: boolean;
  /** There is an unfinished split bill in the card below. */
  hasDraft: boolean;
  /** The page's main card, floating over the blue backdrop. */
  children: React.ReactNode;
}

/**
 * Top of the member home: greeting, a summary strip and the main card, over a
 * blue backdrop on mobile. Must sit outside the FlatSectionsProvider, so the card
 * stays a card.
 */
export const HomeHero = ({ isNewUser, hasDraft, children }: HomeHeroProps) => {
  const user = useAuthStore((state) => state.user);
  const { data, loading } = useMyLevel();
  const [greeting, setGreeting] = useState("Halo");

  // The device clock differs between server and client, so only read it after
  // mount; the first render always says "Halo".
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(GREETINGS_BY_HOUR.find(([maxHour]) => hour < maxHour)?.[1] ?? "Halo");
  }, []);

  const firstName = user?.name?.split(" ")[0];
  const subtitle = hasDraft
    ? "Masih ada split bill yang belum selesai"
    : isNewUser
      ? "Yuk mulai split bill pertama kamu"
      : "Mau patungan apa hari ini?";

  // Same source as the level page; don't count savedBills, they can differ
  const stats = data?.stats;
  const metrics = [
    { label: "Split bill", icon: NavSplitBillMiniIcon, value: stats?.splitCount.toString(), href: "/member/history" },
    { label: "Total", icon: WalletMiniIcon, value: stats && formatCompactIDR(stats.totalAmount), href: "/member/history" },
    { label: "Teman", icon: FriendsMiniIcon, hue: "amber" as const, value: stats?.friendCount.toString() },
  ];

  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-x-4 top-0 h-64 bg-gradient-to-b from-primary via-primary/80 to-transparent sm:hidden" />

      <div className="relative">
        <div className="space-y-0.5 px-1 pb-4 pt-4 sm:pt-0">
          <h1 className="truncate text-2xl font-bold tracking-tight text-white sm:text-foreground">
            {greeting}
            {firstName && `, ${firstName}`}
          </h1>
          <p className="text-sm font-medium text-white sm:text-muted-foreground">{subtitle}</p>
        </div>

        {/* Nothing to sum up yet for a new user, nor when the numbers failed to load */}
        {!isNewUser && (loading || stats) && (
          <ul
            aria-label="Ringkasan"
            aria-busy={loading}
            className="mb-3 grid grid-cols-3 divide-x divide-slate-100 overflow-hidden rounded-sm bg-white sm:mb-4 sm:border sm:border-border"
          >
            {metrics.map(({ label, icon: Icon, hue, value, href }) => {
              const content = (
                <>
                  <Icon hue={hue} className="h-5 w-5 max-[359px]:hidden" />
                  <span className="min-w-0">
                    <span className="block truncate text-base font-bold leading-5 text-foreground tabular-nums">
                      {value ?? (
                        <span className="my-1 block h-3 w-10 animate-pulse rounded-full bg-slate-200/80 motion-reduce:animate-none" />
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">{label}</span>
                  </span>
                </>
              );

              return (
                <li key={label} className="min-w-0">
                  {href ? (
                    <Link
                      href={href}
                      className={cn(
                        METRIC_CLASS,
                        "transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
                      )}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className={METRIC_CLASS}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {children}
      </div>
    </div>
  );
};
