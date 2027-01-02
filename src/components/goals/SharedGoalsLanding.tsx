"use client";

import React, { useMemo } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FLAT_GAP, SectionCard, useFlatSections } from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  FriendsMiniIcon,
  GoalMiniIcon,
  ShareMiniIcon,
} from "@/components/illustrations/icons/MiniIcons";
import { NewGoalSpot } from "@/components/illustrations/spot/NewGoalSpot";
import { useIsHydrated } from "@/hooks/useClientOnly";
import { cn, formatToIDR } from "@/lib/utils";
import { useSharedGoalsStore } from "@/store/useSharedGoalsStore";
import { GoalListRow } from "./GoalListRow";
import { byUrgency, getGoalState } from "./goalStatus";

const FEATURES = [
  {
    icon: <FriendsMiniIcon className="h-9 w-9" hue="blue" />,
    title: "Nabung bareng teman",
    description: "Setoran tiap anggota kecatat rapi.",
  },
  {
    icon: <GoalMiniIcon className="h-9 w-9" />,
    title: "Progress kelihatan",
    description: "Sisa target dan tenggatnya selalu kepantau.",
  },
  {
    icon: <ShareMiniIcon className="h-9 w-9" hue="green" />,
    title: "Bagikan ke grup",
    description: "Kirim ringkasan progress biar makin semangat.",
  },
];

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

interface SharedGoalsLandingProps {
  onCreate: () => void;
  onOpen: (id: string) => void;
}

/**
 * Shared goals home, laid out like InvoiceLanding: a start/summary card, then
 * the goals as `divide-y` rows inside sections. Flat sections on mobile inside
 * a FlatSectionsProvider, ordinary cards elsewhere.
 */
export function SharedGoalsLanding({ onCreate, onOpen }: SharedGoalsLandingProps) {
  const flat = useFlatSections();
  const goals = useSharedGoalsStore((state) => state.goals);
  // Goals live in localStorage, so the server render is always empty: wait for
  // hydration instead of flashing the first-visit layout at people with goals
  const hydrated = useIsHydrated();

  const { running, done, collected, target } = useMemo(() => {
    const running = goals.filter((g) => getGoalState(g) !== "done").sort(byUrgency);
    const done = goals.filter((g) => getGoalState(g) === "done");
    return {
      running,
      done,
      collected: goals.reduce((sum, g) => sum + g.currentAmount, 0),
      target: goals.reduce((sum, g) => sum + g.targetAmount, 0),
    };
  }, [goals]);

  if (!hydrated) {
    // Same cards as the loaded page, so nothing jumps when goals arrive
    return (
      <div className={cn("space-y-3", flat && FLAT_GAP)} aria-busy="true" aria-label="Memuat shared goals">
        <SectionCard className="space-y-4 p-4">
          <div className="space-y-2">
            <div className={cn("h-3 w-28 rounded-full", PULSE)} />
            <div className={cn("h-7 w-44 rounded-full", PULSE)} />
          </div>
          <div className={cn("h-2 w-full rounded-full", PULSE)} />
          <div className={cn("h-12 w-full rounded-sm", PULSE)} />
        </SectionCard>
        <SectionCard className="overflow-hidden">
          <div className="flex h-[52px] items-center px-4 pt-4 pb-1">
            <div className={cn("h-4 w-32 rounded-full", PULSE)} />
          </div>
          <div className="divide-y divide-slate-100">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
                <div className="flex-1 space-y-2">
                  <div className={cn("h-3.5 w-32 rounded-full", PULSE)} />
                  <div className={cn("h-3 w-24 rounded-full", PULSE)} />
                  <div className={cn("h-1.5 w-full rounded-full", PULSE)} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  const hasGoals = goals.length > 0;
  const overall = target > 0 ? Math.min(Math.round((collected / target) * 100), 100) : 0;

  return (
    <div className={cn("space-y-3", flat && FLAT_GAP)}>
      {hasGoals ? (
        // Summary across every goal, with the way to start another
        <SectionCard className="space-y-4 p-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">
              Total terkumpul · {goals.length} goal
            </p>
            <p
              className={cn(
                "whitespace-nowrap font-bold tracking-tight text-primary tabular-nums",
                collected >= 100_000_000 ? "text-2xl" : "text-3xl",
              )}
            >
              {formatToIDR(collected)}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-foreground">
                {done.length > 0 ? `${done.length} dari ${goals.length} goal tercapai` : "Belum ada goal yang tercapai"}
              </span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                dari {formatToIDR(target)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progress semua goal"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={overall}
              className="h-2 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
                style={{ width: `${overall}%` }}
              />
            </div>
          </div>

          <Button onClick={onCreate} className="h-12 w-full font-bold">
            Buat goal baru
          </Button>
        </SectionCard>
      ) : (
        <SectionCard className="space-y-4 p-4">
          <div className="flex items-center gap-3">
            <NewGoalSpot className="h-16 w-16" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <h2 className="text-base font-bold text-foreground">Buat goal baru</h2>
              <p className="text-xs text-muted-foreground">
                Tentukan target dan anggotanya, lalu catat setoran tiap orang.
              </p>
            </div>
          </div>
          <Button onClick={onCreate} className="h-12 w-full font-bold">
            Buat goal
          </Button>
        </SectionCard>
      )}

      {running.length > 0 && (
        <SectionCard className="overflow-hidden">
          <SectionHeader title="Sedang berjalan" meta={`${running.length} goal`} />
          <div className="divide-y divide-slate-100">
            {running.map((goal) => (
              <GoalListRow key={goal.id} goal={goal} onOpen={() => onOpen(goal.id)} />
            ))}
          </div>
        </SectionCard>
      )}

      {done.length > 0 && (
        <SectionCard className="overflow-hidden">
          <SectionHeader title="Tercapai" meta={`${done.length} goal`} />
          <div className="divide-y divide-slate-100">
            {done.map((goal) => (
              <GoalListRow key={goal.id} goal={goal} onOpen={() => onOpen(goal.id)} />
            ))}
          </div>
        </SectionCard>
      )}

      {/* First visit only: what a shared goal can do */}
      {!hasGoals && (
        <SectionCard className="space-y-4 p-4">
          <h2 className="text-base font-bold text-foreground">Yang kamu dapat</h2>
          <ul className="space-y-4">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-center gap-3">
                {feature.icon}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {hasGoals && (
        <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-muted-foreground">
          <Lock className="h-3 w-3" aria-hidden /> Tersimpan di perangkat kamu
        </p>
      )}
    </div>
  );
}
