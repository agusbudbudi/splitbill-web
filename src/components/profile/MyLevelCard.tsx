"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GiftMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { cn, formatToIDR } from "@/lib/utils";
import { useMyLevel } from "@/hooks/useMyLevel";
import {
  computeAchievableProgress,
  getLevelThemeIndex,
  LEVEL_GLOW,
  LEVEL_ICONS,
  LEVEL_METRIC_LABELS,
  LEVEL_THEMES,
} from "@/lib/utils/level";
import type { UserLevelMeResponse } from "@/lib/types/level";

/**
 * What still stands between the user and the next level. A level needs all its
 * rules, so this follows the one furthest from done: the bar never looks nearly
 * full while something else is still missing.
 */
function getNextLevelProgress({ nextLevel, stats }: UserLevelMeResponse) {
  if (!nextLevel) return null;

  const unfinished = computeAchievableProgress(nextLevel.rules, stats)
    .filter(({ remaining }) => remaining > 0)
    .sort((a, b) => a.percent - b.percent);
  if (unfinished.length === 0) return null;

  const [{ rule, remaining, percent }] = unfinished;
  const amount =
    rule.metric === "totalAmount"
      ? formatToIDR(remaining)
      : `${remaining} ${LEVEL_METRIC_LABELS[rule.metric]}`;
  const others = unfinished.length > 1 ? ` + ${unfinished.length - 1}\u00a0syarat` : "";

  return { percent, name: nextLevel.name, hint: `${amount}${others} lagi ke level\u00a0${nextLevel.order}` };
}

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

/** Same size and columns as the banner: mascot, then label + name, progress bar, hint. */
export const MyLevelCardSkeleton = ({ className }: { className?: string }) => (
  <div
    aria-busy="true"
    aria-label="Memuat level"
    className={cn(
      "relative flex h-[88px] items-center rounded-md bg-white py-3 pl-4 pr-3 !mt-4 max-sm:!mb-3 sm:border sm:border-border",
      className,
    )}
  >
    <div className="min-w-0 flex-1 pl-24 sm:pl-30">
      <div className="flex h-6 items-center gap-1.5">
        <div className={cn("h-5 w-[54px] shrink-0 rounded-full max-[359px]:hidden", PULSE)} />
        <div className={cn("h-4 w-28 rounded-full", PULSE)} />
      </div>
      <div className={cn("mt-1.5 h-1.5 rounded-full", PULSE)} />
      <div className={cn("mt-2 h-3 w-40 max-w-full rounded-full", PULSE)} />
    </div>
    <div className={cn("absolute left-7 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full sm:left-9", PULSE)} />
  </div>
);

/**
 * The user's level, as a banner between flat sections (like PromoBanner). Same
 * color and glow as the hero on /member/level, which it opens.
 */
export function MyLevelCard({ className }: { className?: string }) {
  const { data, loading } = useMyLevel();

  if (loading) return <MyLevelCardSkeleton className={className} />;

  // Belum ada level terkonfigurasi sama sekali — sembunyikan card, jangan
  // tampilkan empty state yang membingungkan di halaman profile.
  if (!data?.currentLevel) return null;

  const { currentLevel } = data;
  const themeIndex = getLevelThemeIndex(currentLevel.order);
  const theme = LEVEL_THEMES[themeIndex];
  const progress = getNextLevelProgress(data);
  const hasUnclaimedReward = data.achievements?.some(
    ({ claimed, rewardsSnapshot }) => !claimed && rewardsSnapshot.length > 0,
  );
  return (
    <Link
      href="/member/level"
      className={cn(
        "relative flex min-h-[88px] items-center rounded-md py-3 pl-4 pr-3 transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none !mt-4 max-sm:!mb-3",
        LEVEL_GLOW,
        theme.accent,
        "text-white",
        className,
      )}
    >
      <span className="min-w-0 flex-1 pl-24 sm:pl-30">
        <span className="flex items-center gap-1.5">
          <span className={cn("shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold max-[359px]:hidden", theme.text)}>
            Level {currentLevel.order}
          </span>
          <span className="truncate text-base font-bold">{currentLevel.name}</span>
          <ChevronRight className="-ml-1 h-4 w-4 shrink-0" aria-hidden />
        </span>
        {progress && (
          <span
            role="progressbar"
            aria-label={`Progress ke level ${progress.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
            className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/35"
          >
            <span
              className="block h-full rounded-full bg-white"
              style={{ width: `${progress.percent}%` }}
            />
          </span>
        )}
        {hasUnclaimedReward ? (
          <span className="mt-1.5 flex items-center gap-1 text-sm font-medium">
            <GiftMiniIcon className="h-4 w-4" hue="amber" />
            Ada hadiah buat diklaim
          </span>
        ) : (
          <span className="mt-1.5 line-clamp-2 text-balance text-sm font-medium leading-snug">
            {progress?.hint || currentLevel.description || "Lihat keuntungan level kamu"}
          </span>
        )}
      </span>
      {/* Taller than the banner on purpose: the mascot pops out of the top edge */}
      <img
        src={currentLevel.icon || LEVEL_ICONS[themeIndex]}
        alt=""
        className="pointer-events-none absolute bottom-0 left-2 h-[104px] w-[104px] object-contain object-bottom sm:left-4"
      />
    </Link>
  );
}
