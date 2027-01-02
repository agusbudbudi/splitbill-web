"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import * as htmlToImage from "html-to-image";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import {
  FLAT_BACKDROP,
  FLAT_GAP,
  FlatSectionsProvider,
  SectionCard,
} from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { ShareMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { EmptyWalletSpot } from "@/components/illustrations/spot/EmptyWalletSpot";
import { ShareGoalReceipt } from "@/components/goals/ShareGoalReceipt";
import { ContributionInputBottomSheet } from "@/components/goals/ContributionInputBottomSheet";
import { cn, formatToIDR, getFriendAvatarUrl } from "@/lib/utils";
import { type Contribution, useSharedGoalsStore } from "@/store/useSharedGoalsStore";
import {
  GOAL_STATE_STYLE,
  getDaysLeft,
  getDeadlineLabel,
  getGoalProgress,
  getGoalState,
} from "./goalStatus";

interface GoalDetailViewProps {
  goalId: string | null;
  onClose: () => void;
  onEdit: (id: string) => void;
}

const DAY_MS = 1000 * 60 * 60 * 24;
const HISTORY_PREVIEW = 5;

const STATUS_BADGE = {
  active: "bg-primary/10 text-primary",
  done: "bg-emerald-50 text-emerald-600",
  overdue: "bg-amber-200/80 text-amber-800",
} as const;

const formatDate = (iso: string, month: "short" | "long" = "short") =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month, year: "numeric" });

function relativeDate(iso: string) {
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return "Baru aja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return formatDate(iso);
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function celebrate() {
  if (prefersReducedMotion()) return;
  const end = Date.now() + 2500;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 200 };
  const interval = window.setInterval(() => {
    const timeLeft = end - Date.now();
    if (timeLeft <= 0) return window.clearInterval(interval);
    const particleCount = 50 * (timeLeft / 2500);
    confetti({ ...defaults, particleCount, origin: { x: 0.1 + Math.random() * 0.2, y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: 0.7 + Math.random() * 0.2, y: Math.random() - 0.2 } });
  }, 250);
}

/** Running total over time, starting from zero on the day the goal was made. */
function SavingsChart({
  contributions,
  createdAt,
  target,
}: {
  contributions: Contribution[];
  createdAt: string;
  target: number;
}) {
  const gradientId = `goal-chart-${useId().replace(/:/g, "")}`;
  const sorted = [...contributions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const points = sorted.reduce(
    (acc, c) => [...acc, { date: c.date, amount: acc[acc.length - 1].amount + c.amount }],
    [{ date: createdAt, amount: 0 }],
  );
  const total = points[points.length - 1].amount;

  const W = 400;
  const H = 100;
  const max = Math.max(target, total) || 1;
  const coords = points.map((p, i) => ({
    x: (i / (points.length - 1)) * W,
    y: H - (p.amount / max) * H,
  }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const targetY = H - (target / max) * H;

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-24 w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Target line */}
        <line
          x1="0"
          x2={W}
          y1={targetY}
          y2={targetY}
          stroke="#CBD5E1"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          vectorEffect="non-scaling-stroke"
        />
        <path d={`${line} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>{formatDate(createdAt)}</span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 border-t-[1.5px] border-dashed border-slate-300" aria-hidden />
          Target
        </span>
        <span>{formatDate(points[points.length - 1].date)}</span>
      </div>
    </div>
  );
}

export const GoalDetailView = ({ goalId, onClose, onEdit }: GoalDetailViewProps) => {
  const { goals, deleteGoal, removeContribution } = useSharedGoalsStore();
  const goal = goals.find((g) => g.id === goalId);

  const [isContributionSheetOpen, setIsContributionSheetOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<Contribution | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);
  // Reference time for the forecasts, taken once per opened detail
  const [now] = useState(() => Date.now());

  const progress = goal ? getGoalProgress(goal) : 0;

  // Confetti only when the goal is reached while looking at it, not every time
  // a finished goal is opened
  const lastProgress = useRef(progress);
  useEffect(() => {
    if (lastProgress.current < 100 && progress >= 100) celebrate();
    lastProgress.current = progress;
  }, [progress]);

  const stats = useMemo(() => {
    if (!goal) return null;
    const byDate = [...goal.contributions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    const members = goal.members.map((name) => {
      const own = goal.contributions.filter((c) => c.memberId === name);
      return { name, amount: own.reduce((sum, c) => sum + c.amount, 0), count: own.length };
    });
    const top = [...members].sort((a, b) => b.amount - a.amount)[0];
    const frequent = [...members].sort((a, b) => b.count - a.count)[0];

    const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
    const daysLeft = getDaysLeft(goal);

    // Needed per month to make the deadline (a month counts as 30 days)
    const perMonth = remaining > 0 && daysLeft !== null && daysLeft > 0 ? remaining / Math.max(daysLeft / 30, 1) : null;

    // At the pace so far, when the rest would be in
    let forecast: string | null = null;
    if (remaining > 0 && byDate.length > 0) {
      const days = Math.max(Math.ceil((now - new Date(byDate[0].date).getTime()) / DAY_MS), 1);
      const perDay = goal.currentAmount / days;
      if (perDay > 0) {
        const finish = new Date(now + Math.ceil(remaining / perDay) * DAY_MS);
        forecast = finish.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      }
    }

    // Days from creation to the contribution that crossed the target
    let reachedInDays: number | null = null;
    if (remaining === 0) {
      const running = byDate.reduce<number[]>((acc, c) => [...acc, (acc[acc.length - 1] ?? 0) + c.amount], []);
      const crossing = byDate[running.findIndex((t) => t >= goal.targetAmount)];
      const reachedAt = crossing ? new Date(crossing.date).getTime() : now;
      reachedInDays = Math.max(Math.ceil((reachedAt - new Date(goal.createdAt).getTime()) / DAY_MS), 1);
    }

    return {
      members: [...members].sort((a, b) => b.amount - a.amount),
      topName: top && top.amount > 0 ? top.name : null,
      frequentName: frequent && frequent.count > 1 ? frequent.name : null,
      history: [...byDate].reverse(),
      remaining,
      perMonth,
      forecast,
      reachedInDays,
    };
  }, [goal, now]);

  if (!goalId || !goal || !stats) return null;

  const state = getGoalState(goal);
  const style = GOAL_STATE_STYLE[state];
  const history = showAllHistory ? stats.history : stats.history.slice(0, HISTORY_PREVIEW);

  const handleDelete = () => {
    deleteGoal(goal.id);
    toast.success("Goal dihapus");
    onClose();
  };

  const confirmRemoval = () => {
    if (!pendingRemoval) return;
    removeContribution(goal.id, pendingRemoval.id);
    setPendingRemoval(null);
  };

  /** Share sheet with the progress image where supported, a download otherwise. */
  const handleShare = async () => {
    if (!receiptRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(receiptRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const fileName = `Progress-${goal.name.replace(/\s+/g, "-")}.png`;
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], fileName, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: goal.name });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") return;
        }
      }

      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      toast.success("Gambar progress disimpan");
    } catch (err) {
      console.error("Sharing failed:", err);
      toast.error("Gagal bikin gambar, coba lagi");
    }
  };

  const footerStats =
    state === "done"
      ? [
          { label: "Tercapai dalam", value: `${stats.reachedInDays} hari` },
          { label: "Jumlah setoran", value: `${goal.contributions.length} kali` },
        ]
      : [
          stats.perMonth !== null && { label: "Perlu per bulan", value: formatToIDR(Math.ceil(stats.perMonth)) },
          stats.forecast && { label: "Perkiraan selesai", value: stats.forecast },
        ].filter((s): s is { label: string; value: string } => Boolean(s));

  return (
    <>
      {/* Off-screen source for the share image */}
      <div className="pointer-events-none fixed -left-[2000px] top-0" aria-hidden>
        <ShareGoalReceipt ref={receiptRef} goal={goal} progress={progress} />
      </div>

      <Header
        title="Detail goal"
        showBackButton
        onBack={onClose}
        rightContent={
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            aria-label={`Hapus goal ${goal.name}`}
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white transition-colors after:absolute after:-inset-[2px] after:content-[''] hover:bg-white/10 active:scale-95"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        }
      />

      <div className={cn("relative flex w-full flex-1 flex-col", FLAT_BACKDROP)}>
        {/* px-4 on mobile is what the flat sections cancel to bleed edge to edge */}
        <main className="relative z-10 flex-1 px-3 pt-3 pb-8 max-sm:px-4 max-sm:pt-0">
          <FlatSectionsProvider>
            <div className={cn("space-y-3", FLAT_GAP)}>
              {/* Summary: a section like the rest, flush with the header on mobile */}
              <SectionCard className="overflow-hidden">
                <div className="space-y-4 p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold", STATUS_BADGE[state])}>
                        {getDeadlineLabel(goal)}
                      </span>
                      <h2 className="truncate text-xl font-bold text-foreground">{goal.name}</h2>
                      <p className="text-xs text-muted-foreground">
                        {goal.deadline ? `Tenggat ${formatDate(goal.deadline, "long")}` : "Tanpa tenggat"} ·{" "}
                        {goal.members.length} anggota
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(goal.id)}
                      aria-label={`Ubah goal ${goal.name}`}
                      className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold text-muted-foreground">Terkumpul</p>
                    <p
                      className={cn(
                        "whitespace-nowrap font-bold tracking-tight text-primary tabular-nums",
                        goal.currentAmount >= 100_000_000 ? "text-2xl" : "text-3xl",
                      )}
                    >
                      {formatToIDR(goal.currentAmount)}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className={cn("font-semibold", state === "done" ? "text-emerald-600" : "text-foreground")}>
                        {state === "done" ? "Target tercapai" : `Kurang ${formatToIDR(stats.remaining)}`}
                      </span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {progress}% dari {formatToIDR(goal.targetAmount)}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`Progress ${goal.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                      className="h-2 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
                          style.bar,
                        )}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {footerStats.length > 0 && (
                  <div className={cn("grid border-t border-slate-100 bg-slate-50/70", footerStats.length > 1 && "grid-cols-2")}>
                    {footerStats.map((s, i) => (
                      <div key={s.label} className={cn("min-w-0 px-4 py-3", i > 0 && "border-l border-slate-100")}>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <p className="truncate text-sm font-bold text-foreground tabular-nums">{s.value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>

              {/* Who put in how much */}
              <SectionCard className="overflow-hidden">
                <SectionHeader title="Setoran per anggota" meta={`${goal.members.length} orang`} />
                <ul className="divide-y divide-slate-100">
                  {stats.members.map((m) => {
                    const share = goal.currentAmount > 0 ? Math.round((m.amount / goal.currentAmount) * 100) : 0;
                    return (
                      <li key={m.name} className="flex items-center gap-3 px-4 py-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getFriendAvatarUrl(m.name, 80)}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-full bg-slate-100"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">{m.name}</span>
                          <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                            {m.count > 0 ? `${m.count} kali setor` : "Belum setor"}
                            {m.name === stats.topName && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
                                Setoran terbesar
                              </span>
                            )}
                            {m.name === stats.frequentName && m.name !== stats.topName && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                                Paling rajin
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-bold text-foreground tabular-nums">
                            {formatToIDR(m.amount)}
                          </span>
                          <span className="block text-xs text-muted-foreground tabular-nums">{share}%</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </SectionCard>

              {goal.contributions.length > 0 && (
                <SectionCard className="space-y-3 p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-base font-bold text-foreground">Tren tabungan</h2>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {goal.contributions.length} setoran
                    </span>
                  </div>
                  <SavingsChart contributions={goal.contributions} createdAt={goal.createdAt} target={goal.targetAmount} />
                </SectionCard>
              )}

              <SectionCard className="overflow-hidden">
                <SectionHeader
                  title="Riwayat setoran"
                  meta={goal.contributions.length > 0 ? `${goal.contributions.length} setoran` : undefined}
                />
                {history.length === 0 ? (
                  <SectionMessage
                    illustration={<EmptyWalletSpot className="h-24 w-24" />}
                    title="Belum ada setoran"
                    description="Catat setoran pertama biar progress-nya mulai jalan."
                  />
                ) : (
                  <>
                    <ul className="divide-y divide-slate-100">
                      {history.map((c) => (
                        <li key={c.id} className="flex items-center gap-3 py-3 pl-4 pr-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getFriendAvatarUrl(c.memberId, 80)}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-full bg-slate-100"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-foreground">{c.memberId}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {relativeDate(c.date)}
                              {c.note && <> · {c.note}</>}
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-bold text-emerald-600 tabular-nums">
                            +{formatToIDR(c.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPendingRemoval(c)}
                            aria-label={`Hapus setoran ${c.memberId} ${formatToIDR(c.amount)}`}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:scale-95"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    {stats.history.length > HISTORY_PREVIEW && (
                      <button
                        type="button"
                        onClick={() => setShowAllHistory((v) => !v)}
                        aria-expanded={showAllHistory}
                        className="flex h-12 w-full cursor-pointer items-center justify-center gap-1 border-t border-slate-100 text-xs font-bold text-primary transition-colors hover:bg-slate-50 active:bg-slate-100"
                      >
                        {showAllHistory ? "Tampilkan lebih sedikit" : `Lihat semua ${stats.history.length} setoran`}
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform motion-reduce:transition-none", showAllHistory && "rotate-180")}
                        />
                      </button>
                    )}
                  </>
                )}
              </SectionCard>

              <SectionCard className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <ShareMiniIcon className="h-9 w-9" hue="green" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h2 className="text-base font-bold text-foreground">Bagikan progress</h2>
                    <p className="text-xs text-muted-foreground">Kirim gambar progress-nya ke grup biar makin semangat.</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleShare}
                  loadingText="Menyiapkan gambar..."
                  className="h-12 w-full border-slate-200 font-bold shadow-none"
                >
                  Bagikan gambar
                </Button>
              </SectionCard>
            </div>
          </FlatSectionsProvider>
        </main>
      </div>

      {/* Sticky footer: the one primary action on this page */}
      <div className="sticky bottom-0 z-50 mt-auto flex w-full justify-center">
        <div className="w-full max-w-[600px] bg-background px-4 pb-4 pb-safe max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white max-sm:pt-3">
          <Button onClick={() => setIsContributionSheetOpen(true)} className="h-14 w-full gap-2 text-base font-bold">
            <Plus className="h-5 w-5" /> Tambah setoran
          </Button>
        </div>
      </div>

      <ContributionInputBottomSheet
        isOpen={isContributionSheetOpen}
        onClose={() => setIsContributionSheetOpen(false)}
        goal={goal}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Hapus goal ini?"
        description="Goal dan semua riwayat setorannya bakal hilang permanen."
        confirmText="Ya, hapus"
        tone="danger"
      />

      <ConfirmationModal
        isOpen={!!pendingRemoval}
        onClose={() => setPendingRemoval(null)}
        onConfirm={confirmRemoval}
        title="Hapus setoran ini?"
        description={
          pendingRemoval
            ? `Setoran ${formatToIDR(pendingRemoval.amount)} dari ${pendingRemoval.memberId} dihapus dan progress-nya berkurang.`
            : ""
        }
        confirmText="Ya, hapus"
        tone="danger"
      />
    </>
  );
};
