"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PersonSelector } from "@/components/splitbill/PersonSelector";
import { SplitTypeToggle } from "@/components/splitbill/SplitTypeToggle";
import {
  useSplitBillStore,
  AdditionalExpense,
} from "@/store/useSplitBillStore";
import { Check, Save, Tag, Trash2 } from "lucide-react";
import { haptic } from "@/lib/utils/haptics";
import { formatToIDR, cn } from "@/lib/utils";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

interface EditAdditionalExpenseBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  expenseId: string | null;
}

export const EditAdditionalExpenseBottomSheet = ({
  isOpen,
  onClose,
  expenseId,
}: EditAdditionalExpenseBottomSheetProps) => {
  const {
    people,
    expenses,
    additionalExpenses,
    updateAdditionalExpense,
    removeAdditionalExpense,
  } = useSplitBillStore();

  // Local state for form
  const [name, setName] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [isPercentage, setIsPercentage] = useState(false);
  const [percentageStr, setPercentageStr] = useState("");
  const [selectedWho, setSelectedWho] = useState<string[]>([]);
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState<"equally" | "proportionally">(
    "proportionally",
  );
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Calculate subtotal from main expenses for percentage calculation
  const subtotal = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const isInputNegative = () => {
    if (isPercentage) {
      return (parseFloat(percentageStr) || 0) < 0;
    } else {
      return amountStr.includes("-");
    }
  };

  useEffect(() => {
    if (isOpen && expenseId) {
      const found = additionalExpenses.find((e) => e.id === expenseId);
      if (found) {
        setName(found.name);
        setAmountStr(formatToIDR(found.amount));
        setSelectedWho(found.who);
        setPaidBy(found.paidBy);
        setSplitType(found.splitType);

        // Reset percentage mode on open, default to fixed amount edit
        setIsPercentage(false);
        setPercentageStr("");
      }
    }
  }, [isOpen, expenseId, additionalExpenses]);

  const handleToggleWho = (name: string) => {
    haptic();
    setSelectedWho((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleSave = () => {
    if (!expenseId) return;

    let finalAmount = 0;

    // Calculate amount based on mode
    if (isPercentage && subtotal > 0) {
      const pct = parseFloat(percentageStr) || 0;
      finalAmount = (subtotal * pct) / 100;
    } else {
      const cleaned = amountStr.replace(/[^-0-9]/g, "");
      finalAmount = parseFloat(cleaned) || 0;
    }

    if (finalAmount === 0) return;

    const isNegative = finalAmount < 0;

    // If positive but paidBy is still "merchant" (leftover from previous negative value),
    // treat it as empty — user must pick a real person
    const effectivePaidBy = !isNegative && paidBy === "merchant" ? "" : paidBy;
    const finalPaidBy = isNegative ? "merchant" : effectivePaidBy;

    if (!name || selectedWho.length === 0 || (!finalPaidBy && !isNegative)) {
      haptic("error");
      toast.error("Lengkapi nama, jumlah, yang bayar, dan split dulu ya");
      return;
    }

    // Append percentage to name if in percentage mode
    let finalName = name;
    if (isPercentage) {
      // If name already has %, maybe remove it first or just update it
      // Simpler: Just use current name, but maybe append % if meaningful.
      // V1 usually handles this by the type label.
      // Let's just update the amount for now.
    }

    updateAdditionalExpense(expenseId, {
      name: finalName,
      amount: finalAmount,
      who: selectedWho,
      paidBy: finalPaidBy,
      splitType,
    });

    onClose();
  };

  const handleDelete = () => {
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (expenseId) {
      removeAdditionalExpense(expenseId);
      setIsConfirmOpen(false);
      onClose();
    }
  };

  return (
    <>
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Edit biaya tambahan"
      headerAction={
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Hapus biaya tambahan"
          className="flex h-11 w-11 items-center justify-center rounded-full text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      }
      footer={
        <Button onClick={handleSave} className="h-12 w-full text-base font-bold">
          <Save className="mr-2 h-5 w-5" /> Simpan
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="edit-adx-name" className="px-1 text-sm font-bold">Nama biaya</label>
          <Input
            id="edit-adx-name"
            placeholder="Contoh: Pajak, Service, Diskon"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-base sm:text-sm"
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <label className="px-1 text-sm font-bold">{isPercentage ? "Persentase" : "Nominal"}</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              {isPercentage ? (
                <>
                  <Input
                    inputMode="decimal"
                    placeholder="10"
                    value={percentageStr}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^-0-9.,]/g, "").replace(",", ".");
                      setPercentageStr(parseFloat(cleaned) > 100 ? "100" : cleaned);
                    }}
                    className="pr-10 text-base font-bold sm:text-sm"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">%</span>
                </>
              ) : (
                <Input
                  placeholder="Rp 0"
                  value={amountStr}
                  onChange={(e) => {
                    const input = e.target.value;
                    const isNegativeInput = input.includes("-");
                    const numericVal = parseInt(input.replace(/[^0-9]/g, ""));
                    if (isNaN(numericVal)) {
                      setAmountStr(isNegativeInput ? "-" : "");
                    } else {
                      setAmountStr((isNegativeInput ? "-" : "") + formatToIDR(numericVal));
                    }
                    // Positive again: the merchant can't be the payer, pick a person
                    if (!isNegativeInput && paidBy === "merchant") {
                      setPaidBy("");
                    }
                  }}
                  className="text-base font-bold sm:text-sm"
                  autoComplete="off"
                />
              )}
            </div>
            <div role="radiogroup" aria-label="Satuan" className="flex shrink-0 gap-1 rounded-sm bg-slate-200/70 p-1">
              {[
                { pct: true, label: "%" },
                { pct: false, label: "Rp" },
              ].map((unit) => (
                <button
                  key={unit.label}
                  type="button"
                  role="radio"
                  aria-checked={isPercentage === unit.pct}
                  onClick={() => {
                    haptic();
                    setIsPercentage(unit.pct);
                  }}
                  className={cn(
                    "h-10 w-11 rounded-[6px] text-sm font-bold transition-colors cursor-pointer",
                    isPercentage === unit.pct
                      ? "bg-white text-primary shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
                      : "text-slate-500",
                  )}
                >
                  {unit.label}
                </button>
              ))}
            </div>
          </div>

          {isPercentage && (
            <>
              <div className="flex gap-2 pt-1">
                {(name.toLowerCase().includes("diskon") || name.toLowerCase().includes("discount")
                  ? [-5, -10, -20]
                  : [5, 10, 11]
                ).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      haptic();
                      setPercentageStr(p.toString());
                    }}
                    className={cn(
                      "h-9 rounded-full border px-4 text-sm font-semibold transition-all active:scale-95 cursor-pointer",
                      percentageStr === p.toString()
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 bg-white text-muted-foreground",
                    )}
                  >
                    {p}%
                  </button>
                ))}
              </div>
              <p className="px-1 text-xs text-muted-foreground">
                {percentageStr || "0"}% dari subtotal {formatToIDR(subtotal)} ={" "}
                <span className="font-bold text-primary">
                  {formatToIDR((subtotal * (parseFloat(percentageStr) || 0)) / 100)}
                </span>
              </p>
            </>
          )}
        </div>

        <div className="space-y-2">
          <label className="px-1 text-sm font-bold">Cara bagi</label>
          <SplitTypeToggle value={splitType} onChange={setSplitType} />
          <p className="px-1 text-xs leading-relaxed text-muted-foreground">
            {splitType === "proportionally"
              ? "Dibagi sesuai besar belanja masing-masing orang."
              : "Dibagi sama rata ke semua orang yang dipilih."}
          </p>
        </div>

        {isInputNegative() ? (
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <label className="px-1 text-sm font-bold">Dibayar oleh <span className="font-normal text-muted-foreground">(yang nalangin bayar)</span></label>
            <div className="flex items-start gap-2 rounded-sm bg-success/10 p-3 text-success">
              <Tag className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold leading-relaxed">
                Potongan dari <strong>merchant</strong>, otomatis ngurangin tagihan tiap orang yang ikut.
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <label className="px-1 text-sm font-bold">Dibayar oleh <span className="font-normal text-muted-foreground">(yang nalangin bayar)</span></label>
            <div className="flex flex-wrap gap-4">
              {people.map((person) => (
                <PersonSelector
                  key={person}
                  name={person}
                  isSelected={paidBy === person}
                  onClick={(n) => {
                    haptic();
                    setPaidBy(n);
                  }}
                  size="md"
                />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between px-1">
            <label className="text-sm font-bold">Split dengan siapa</label>
            <button
              type="button"
              onClick={() => {
                haptic();
                setSelectedWho(selectedWho.length === people.length ? [] : [...people]);
              }}
              className="flex h-7 items-center gap-1 rounded-full bg-primary/5 px-2.5 text-xs font-bold text-primary transition-all hover:bg-primary/10 active:scale-95 cursor-pointer"
            >
              {selectedWho.length === people.length ? (
                "Batal pilih semua"
              ) : (
                <>
                  <Check className="h-3 w-3" />
                  Pilih semua
                </>
              )}
            </button>
          </div>
          <div className="flex flex-wrap gap-4">
            {people.map((person) => (
              <PersonSelector
                key={person}
                name={person}
                isSelected={selectedWho.includes(person)}
                onClick={handleToggleWho}
                size="md"
              />
            ))}
          </div>
        </div>
      </div>
    </BottomSheet>

    <ConfirmationModal
      isOpen={isConfirmOpen}
      onClose={() => setIsConfirmOpen(false)}
      onConfirm={confirmDelete}
      title="Hapus biaya tambahan ini?"
      description="Biayanya bakal hilang dari split bill ini."
      confirmText="Ya, hapus"
      tone="danger"
    />
    </>
  );
};
