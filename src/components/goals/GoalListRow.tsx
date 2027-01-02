import React from "react";
import { ChevronRight } from "lucide-react";
import { cn, formatToIDR } from "@/lib/utils";
import type { SharedGoal } from "@/store/useSharedGoalsStore";
import { GoalMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import {
  LIST_ROW_LINK_CLASS,
  LIST_ROW_TILE_CLASS,
} from "@/components/splitbill/SplitBillListCard";
import { GOAL_STATE_STYLE, getDeadlineLabel, getGoalProgress, getGoalState } from "./goalStatus";

/**
 * Shared goal counterpart of InvoiceListRow, for a `divide-y` list. A button,
 * not a link: the goal detail opens in place on /shared-goals.
 *
 * Name and amount share the first line, deadline and target the second, and
 * the progress bar spans the whole text column, so bars line up across rows
 * and the name keeps its room on a 375px screen.
 */
export function GoalListRow({ goal, onOpen }: { goal: SharedGoal; onOpen: () => void }) {
  const progress = getGoalProgress(goal);
  const state = getGoalState(goal);
  const style = GOAL_STATE_STYLE[state];

  return (
    <button type="button" onClick={onOpen} className={cn(LIST_ROW_LINK_CLASS, "w-full cursor-pointer text-left")}>
      <span className={LIST_ROW_TILE_CLASS}>
        <GoalMiniIcon className="h-7 w-7" hue={style.hue} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 truncate text-sm font-bold text-foreground">{goal.name}</span>
          <span className="shrink-0 text-sm font-bold text-foreground tabular-nums">
            {formatToIDR(goal.currentAmount)}
          </span>
        </span>

        <span className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
          <span className="min-w-0 truncate">
            <span className={cn(state !== "active" && "font-semibold", style.text)}>{getDeadlineLabel(goal)}</span>
            {" · "}
            {goal.members.length} anggota
          </span>
          <span className="shrink-0 tabular-nums">dari {formatToIDR(goal.targetAmount)}</span>
        </span>

        <span className="mt-2 flex items-center gap-2">
          <span
            role="progressbar"
            aria-label={`Progress ${goal.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100"
          >
            <span
              className={cn(
                "block h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
                style.bar,
              )}
              style={{ width: `${progress}%` }}
            />
          </span>
          <span className="w-9 shrink-0 text-right text-[11px] font-bold text-foreground tabular-nums">
            {progress}%
          </span>
        </span>
      </span>

      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </button>
  );
}
