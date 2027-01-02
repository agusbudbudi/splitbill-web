"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { cn, formatToIDR, getFriendAvatarUrl } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { DraftProgress } from "@/components/ui/DraftProgress";
import { SectionCard } from "@/components/ui/SectionCard";
import { isIncomplete } from "@/components/splitbill/IncompleteBadge";
import { calculateBill } from "@/hooks/useBillCalculations";

const MAX_AVATARS = 3;

/**
 * The unfinished split bill draft: what it is, how far along, and one button
 * to the exact step that still needs something. A plain card, or a full-bleed
 * section on mobile inside a FlatSectionsProvider.
 */
export const OngoingSplitBillCard = () => {
  const expenses = useSplitBillStore((state) => state.expenses);
  const additionalExpenses = useSplitBillStore((state) => state.additionalExpenses);
  const activityName = useSplitBillStore((state) => state.activityName);
  const people = useSplitBillStore((state) => state.people);
  const selectedPaymentMethodIds = useSplitBillStore(
    (state) => state.selectedPaymentMethodIds
  );

  const name = activityName?.trim() ?? "";
  const hasExpenses = expenses.length > 0;

  // Show card if activity has started (name present, expenses exist, or people added)
  if (!name && !hasExpenses && people.length === 0) return null;

  const rows = [...expenses, ...additionalExpenses];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  // Same rule as the wizard: a row needs a payer and people to split with
  const incompleteCount = rows.filter(isIncomplete).length;
  // What the wizard would actually split (a discount bigger than the items
  // leaves it at Rp0 or minus); the save button stays off until it's positive
  const hasPositiveTotal =
    calculateBill({ people, expenses, additionalExpenses }).totalSpent > 0;

  const checks = [
    people.length >= 2,
    hasExpenses,
    // Items done = all complete and adding up to more than Rp0
    hasExpenses && incompleteCount === 0 && hasPositiveTotal,
    !!name,
    selectedPaymentMethodIds.length > 0,
  ];
  const doneCount = checks.filter(Boolean).length;
  const isReady = doneCount === checks.length;

  // The first thing still missing decides the hint, the button and the step.
  // `href` opens that step; `ctaHref` only differs when the button also saves.
  const next: { hint: string; cta: string; href: string; ctaHref?: string } =
    people.length < 2
      ? { hint: "Butuh minimal 2 orang", cta: "Tambah teman", href: "/split-bill?step=1" }
      : !hasExpenses
        ? { hint: "Belum ada item", cta: "Tambah item", href: "/split-bill?step=2" }
        : incompleteCount > 0
          ? {
              hint: `${incompleteCount} item belum lengkap`,
              cta: `Atur ${incompleteCount} item lagi`,
              href: "/split-bill?step=2",
            }
          : !hasPositiveTotal
            ? { hint: "Total masih Rp0 atau minus", cta: "Cek item", href: "/split-bill?step=2" }
          : !name
            ? { hint: "Tinggal kasih nama", cta: "Kasih nama", href: "/split-bill?step=3" }
            : !isReady
              ? { hint: "Tinggal pilih dompet penerima", cta: "Pilih dompet penerima", href: "/split-bill?step=3" }
              : {
                  hint: "Semua udah lengkap",
                  cta: "Simpan split bill",
                  href: "/split-bill?step=4",
                  ctaHref: "/split-bill?step=4&finalize=true",
                };

  return (
    <SectionCard className="space-y-4 p-4">
      <Link
        href={next.href}
        className="group flex items-start gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span className="min-w-0 flex-1 space-y-1">
          <span className="inline-flex rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold text-amber-800">
            Belum selesai
          </span>
          <span className="block truncate text-xl font-bold text-foreground">
            {name || "Split bill tanpa nama"}
          </span>
        </span>
        <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </Link>

      {/* Wraps instead of overlapping when a long amount meets a narrow phone */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">
            Total sementara{hasExpenses && ` · ${rows.length} item`}
          </p>
          <p
            className={cn(
              "whitespace-nowrap font-bold tracking-tight text-primary tabular-nums",
              total >= 100_000_000 ? "text-2xl" : "text-3xl",
            )}
          >
            {formatToIDR(total)}
          </p>
        </div>
        {people.length > 0 && (
          <div className="flex shrink-0 flex-col items-end gap-1">
            <div className="flex -space-x-2">
              {people.slice(0, MAX_AVATARS).map((person) => (
                <img
                  key={person}
                  src={getFriendAvatarUrl(person, 64)}
                  alt=""
                  title={person}
                  className="h-8 w-8 rounded-full border-2 border-white bg-white"
                />
              ))}
              {people.length > MAX_AVATARS && (
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[11px] font-bold text-slate-600">
                  +{people.length - MAX_AVATARS}
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-muted-foreground">{people.length} orang</p>
          </div>
        )}
      </div>

      <DraftProgress
        label="Kelengkapan split bill"
        hint={next.hint}
        done={doneCount}
        total={checks.length}
      />

      <Button asChild className="h-12 w-full font-bold">
        <Link href={next.ctaHref ?? next.href}>{next.cta}</Link>
      </Button>
    </SectionCard>
  );
};
