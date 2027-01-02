import type { SharedGoal } from "@/store/useSharedGoalsStore";
import type { HueName } from "@/components/illustrations/spot/tokens";

const DAY_MS = 1000 * 60 * 60 * 24;

export type GoalState = "active" | "done" | "overdue";

export function getGoalProgress(goal: SharedGoal) {
  if (goal.targetAmount <= 0) return 0;
  return Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100);
}

/** Whole days until the deadline (negative once passed), or null without one. */
export function getDaysLeft(goal: SharedGoal, now = Date.now()) {
  if (!goal.deadline) return null;
  return Math.ceil((new Date(goal.deadline).getTime() - now) / DAY_MS);
}

/** Reaching the target wins over the deadline: a funded goal is never "late". */
export function getGoalState(goal: SharedGoal): GoalState {
  if (goal.currentAmount >= goal.targetAmount) return "done";
  const days = getDaysLeft(goal);
  return days !== null && days < 0 ? "overdue" : "active";
}

/** Running goals: late ones first (they need a nudge), then nearest deadline, open-ended last. */
export function byUrgency(a: SharedGoal, b: SharedGoal) {
  const da = getDaysLeft(a) ?? Number.POSITIVE_INFINITY;
  const db = getDaysLeft(b) ?? Number.POSITIVE_INFINITY;
  return da - db;
}

/** Short deadline text for a row or a chip. */
export function getDeadlineLabel(goal: SharedGoal) {
  const state = getGoalState(goal);
  const days = getDaysLeft(goal);
  if (state === "done") return "Tercapai";
  if (days === null) return "Tanpa tenggat";
  if (days < 0) return `Lewat ${Math.abs(days)} hari`;
  if (days === 0) return "Tenggat hari ini";
  return `${days} hari lagi`;
}

export const GOAL_STATE_STYLE: Record<GoalState, { hue: HueName; bar: string; text: string }> = {
  active: { hue: "blue", bar: "bg-primary", text: "text-muted-foreground" },
  done: { hue: "green", bar: "bg-emerald-500", text: "text-emerald-600" },
  overdue: { hue: "amber", bar: "bg-amber-500", text: "text-amber-800" },
};
