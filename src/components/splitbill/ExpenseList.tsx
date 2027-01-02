"use client";

import React, { useEffect, useState } from "react";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { Card, CardContent } from "@/components/ui/Card";
import { Trash2, Edit2, Check, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { trackSplitBill } from "@/lib/gtag";
import { NoticeBanner } from "@/components/ui/NoticeBanner";
import { haptic } from "@/lib/utils/haptics";
import { formatToIDR, cn } from "@/lib/utils";
import { EditExpenseBottomSheet } from "./EditExpenseBottomSheet";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { useFlatSections } from "@/components/ui/SectionCard";

import { QuickAssignHeader } from "./QuickAssignHeader";
import { PersonChip } from "./PersonChip";
import { INCOMPLETE_ROW_CLASS, IncompleteBadge, isIncomplete } from "./IncompleteBadge";

// Temporarily hidden for testing journey without Quick Assign — flip back to show.
const SHOW_QUICK_ASSIGN = false;

export const ExpenseList = () => {
  const { expenses, removeExpense, people, updateExpense, fillEmptyExpenseWho } = useSplitBillStore();
  const unsplitCount = expenses.filter((e) => e.who.length === 0).length;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const flat = useFlatSections();

  // Briefly tint rows that just appeared (manual add, scan import) so the
  // user sees where they landed. Stored-previous-value pattern: no effect needed
  // to detect the change, only to clear the tint later.
  const idsKey = expenses.map((e) => e.id).join(",");
  const [knownIdsKey, setKnownIdsKey] = useState(idsKey);
  const [freshIds, setFreshIds] = useState<string[]>([]);
  if (idsKey !== knownIdsKey) {
    // From an empty list (store hydration, first item) the whole section
    // animates in already; only tint additions to an existing list.
    if (knownIdsKey) {
      const known = new Set(knownIdsKey.split(","));
      setFreshIds(expenses.filter((e) => !known.has(e.id)).map((e) => e.id));
    }
    setKnownIdsKey(idsKey);
  }
  useEffect(() => {
    if (freshIds.length === 0) return;
    const timer = setTimeout(() => setFreshIds([]), 1400);
    return () => clearTimeout(timer);
  }, [freshIds]);

  if (expenses.length === 0) return null;

  return (
    <div id="expense-list-section" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {SHOW_QUICK_ASSIGN && (
        <div className="relative -mx-4 px-3 pt-4 space-y-4 rounded-t-sm overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary via-primary/50 to-transparent pointer-events-none z-0" />
          <div className="relative z-10 space-y-3">
            <div className="space-y-0.5 px-1">
              <h3 className="text-lg font-bold text-white">Atur Cepat ⚡</h3>
              <p className="text-xs text-white/80 font-medium">
                Biar gak input satu-satu, atur semua item sekaligus di sini.
              </p>
            </div>
            <QuickAssignHeader />
          </div>
        </div>
      )}

      <div className={cn("space-y-4", flat && "max-sm:space-y-2")}>
        <div className={cn("flex items-center justify-between px-1", flat && "max-sm:px-0 max-sm:pt-2")}>
          <h3 className="text-lg font-bold">Rincian Belanja</h3>
          <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded-full">
            {expenses.length} Item
          </span>
        </div>

        {/* Scanned items arrive with nobody to split with. One tap fills only
            those; items already set up keep their split and their payer. */}
        {/* Needs 2+ people: with one, "split evenly" would pin every item to them */}
        {unsplitCount > 0 && people.length >= 2 && (
          <NoticeBanner
            icon={<AlertTriangle className="h-4 w-4 text-amber-700" />}
            title={`${unsplitCount} item belum di-split`}
            actionLabel="Bagi rata ke semua"
            onAction={() => {
              haptic("medium");
              trackSplitBill.bulkAssign(unsplitCount, people.length);
              fillEmptyExpenseWho(people);
              toast.success(`${unsplitCount} item dibagi rata ke semua`);
            }}
            fullBleedOnMobile={flat}
            className="rounded-sm"
          />
        )}

        <div className={cn("space-y-3", flat && "max-sm:space-y-2")}>
          {expenses.map((expense) => (
            <Card
              key={expense.id}
              id={`expense-row-${expense.id}`}
              data-incomplete={isIncomplete(expense) || undefined}
              className={cn(
                "overflow-hidden transition-colors duration-700 border scroll-mt-28",
                isIncomplete(expense)
                  ? cn("border-amber-300", INCOMPLETE_ROW_CLASS)
                  : "border-border bg-white shadow-sm",
                freshIds.includes(expense.id) && "bg-primary/10 max-sm:bg-primary/10 duration-0",
                flat && "max-sm:-mx-4 max-sm:rounded-none max-sm:border-0 max-sm:shadow-none",
              )}
            >
              <CardContent className={cn("p-3 sm:p-4", flat && "max-sm:px-4 max-sm:py-4")}>
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm truncate">
                      {expense.item}
                    </h4>
                    {isIncomplete(expense) && <IncompleteBadge row={expense} className="mt-1" />}
                    <p className="text-primary font-bold text-sm sm:text-base mt-0.5">
                      {formatToIDR(expense.amount)}
                    </p>
                  </div>
                  <div className="flex gap-3 sm:gap-1 shrink-0">
                    <button
                      onClick={() => {
                        haptic();
                        setEditingId(expense.id);
                      }}
                      aria-label={`Edit ${expense.item}`}
                      className="relative p-2 sm:p-1.5 rounded-sm bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all cursor-pointer after:absolute after:-inset-[7px] after:content-['']"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        haptic();
                        setConfirmDeleteId(expense.id);
                      }}
                      aria-label={`Hapus ${expense.item}`}
                      className="relative p-2 sm:p-1.5 rounded-sm bg-destructive/5 text-destructive hover:bg-destructive hover:text-white transition-all cursor-pointer after:absolute after:-inset-[7px] after:content-['']"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2.5 pt-3 border-t border-dashed border-primary/10">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Dibayar oleh <span className="font-normal">(yang nalangin bayar)</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {people.map((name) => (
                        <PersonChip
                          key={name}
                          name={name}
                          variant="payer"
                          selected={expense.paidBy === name}
                          onClick={(clicked) =>
                            updateExpense(expense.id, {
                              paidBy: expense.paidBy === clicked ? "" : clicked,
                            })
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Split dengan <span className="font-normal">(yang makan item ini)</span>
                    </span>
                    {people.length > 0 && (
                      <button
                        onClick={() => {
                          const allPeople = people;
                          // If already all selected, clear all. Otherwise, select all.
                          const isAllSelected = expense.who.length === allPeople.length;
                          updateExpense(expense.id, {
                            who: isAllSelected ? [] : [...allPeople],
                          });
                        }}
                        className="h-7 px-2.5 rounded-full bg-primary/5 hover:bg-primary/10 text-xs font-bold text-primary cursor-pointer active:scale-95 transition-all"
                      >
                        {expense.who.length === people.length
                          ? "Batal pilih semua"
                          : (
                            <span className="flex items-center gap-1">
                              <Check className="h-3 w-3" />
                              Pilih semua
                            </span>
                          )}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {people.map((name) => {
                      const isSelected = expense.who.includes(name);
                      return (
                        <PersonChip
                          key={name}
                          name={name}
                          variant="who"
                          selected={isSelected}
                          onClick={() => {
                            const newWho = isSelected
                              ? expense.who.filter((w) => w !== name)
                              : [...expense.who, name];
                            updateExpense(expense.id, { who: newWho });
                          }}
                        />
                      );
                    })}
                    {people.length === 0 && (
                      <p className="text-xs text-muted-foreground italic">
                        Belum ada anggota. Tambahkan teman di atas terlebih dahulu.
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <EditExpenseBottomSheet
        isOpen={!!editingId}
        onClose={() => setEditingId(null)}
        expenseId={editingId}
      />

      <ConfirmationModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            haptic("medium");
            removeExpense(confirmDeleteId);
            setConfirmDeleteId(null);
          }
        }}
        title="Hapus item ini?"
        description="Itemnya bakal hilang dari split bill ini."
        confirmText="Ya, hapus"
        tone="danger"
      />
    </div>
  );
};
