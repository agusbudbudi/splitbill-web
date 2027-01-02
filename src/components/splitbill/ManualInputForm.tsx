"use client";

import React, { useRef, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { Badge } from "@/components/ui/Badge";
import { Plus, Check, CheckCircle2, ArrowDown } from "lucide-react";
import { cn, formatToIDR } from "@/lib/utils";
import { PersonSelector } from "./PersonSelector";
import { AddButton } from "@/components/ui/AddButton";
import { toast } from "sonner";
import { haptic } from "@/lib/utils/haptics";
import { revealRow } from "@/lib/utils/revealRow";

export const ManualInputForm = () => {
  const { people, expenses, addExpense, lastPaidBy, lastWho } = useSplitBillStore();

  const [item, setItem] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [selectedWho, setSelectedWho] = useState<string[]>(lastWho);
  const [paidBy, setPaidBy] = useState(lastPaidBy);
  // Inline confirmation instead of a toast: the new row lands far below the
  // form, so say where it went and offer a jump to it.
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);
  const itemInputRef = useRef<HTMLInputElement>(null);

  // Update defaults if store defaults change and current is empty
  React.useEffect(() => {
    if (selectedWho.length === 0 && lastWho.length > 0) {
      setSelectedWho(lastWho);
    }
    if (!paidBy && lastPaidBy) {
      setPaidBy(lastPaidBy);
    }
  }, [lastWho, lastPaidBy]);

  const amount = parseFloat(amountStr.replace(/[^0-9]/g, "")) || 0;

  const handleToggleWho = (name: string) => {
    haptic();
    setSelectedWho((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleAddExpense = () => {
    if (!item || amount <= 0 || selectedWho.length === 0 || !paidBy) {
      haptic("error");
      toast.error("Lengkapi nama, jumlah, yang bayar, dan split dulu ya");
      return;
    }

    addExpense({
      item,
      amount,
      who: selectedWho,
      paidBy,
    });

    // Reset form but keep the assignments for next item
    setItem("");
    setAmountStr("");
    setLastAddedName(item);
    haptic("medium");
    itemInputRef.current?.focus();
  };

  const scrollToNewestItem = () => {
    const rows = document.querySelectorAll<HTMLElement>('[id^="expense-row-"]');
    // The add-time tint has usually faded by now; point at the row again
    revealRow(rows[rows.length - 1], { color: "rgba(71, 159, 234, 0.18)" });
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-bold px-1 h-6 flex items-center">
            Nama Item
          </label>
          <Input
            ref={itemInputRef}
            placeholder="Makan malam, Tiket..."
            value={item}
            onChange={(e) => {
              setItem(e.target.value);
              setLastAddedName(null);
            }}
            className="bg-white border-primary/10 h-12"
            enterKeyHint="next"
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                document.getElementById("manual-amount-input")?.focus();
              }
            }}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold flex items-center gap-1 px-1 h-6">
            Jumlah (Rp)
          </label>
          <Input
            id="manual-amount-input"
            placeholder="Contoh: 50.000"
            value={amountStr}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, "");
              setAmountStr(val ? formatToIDR(parseInt(val)) : "");
            }}
            className="bg-white border-primary/10 h-12 font-bold text-primary"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddExpense();
              }
            }}
          />
        </div>
      </div>

      <div className="space-y-5 border-t border-slate-100 pt-4">
          <div className="space-y-3">
            <label className="text-sm font-bold px-1">Dibayar oleh <span className="font-normal text-muted-foreground">(yang nalangin bayar)</span></label>
            <div className="flex flex-wrap gap-4">
              {people.map((name) => (
                <PersonSelector
                  key={name}
                  name={name}
                  isSelected={paidBy === name}
                  onClick={(name) => {
                    haptic();
                    setPaidBy(name);
                  }}
                  size="md"
                />
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-primary/10 pt-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-sm font-bold">Split dengan <span className="font-normal text-muted-foreground">(yang makan item ini)</span></label>
              <button
                onClick={() =>
                  setSelectedWho(
                    selectedWho.length === people.length ? [] : [...people],
                  )
                }
                className="h-7 px-2.5 rounded-full bg-primary/5 hover:bg-primary/10 text-xs font-bold text-primary flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                {selectedWho.length === people.length ? (
                  "Batal Pilih Semua"
                ) : (
                  <>
                    <Check className="w-3 h-3" />
                    Pilih Semua
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap gap-4">
              {people.map((name) => (
                <PersonSelector
                  key={name}
                  name={name}
                  isSelected={selectedWho.includes(name)}
                  onClick={handleToggleWho}
                  size="md"
                />
              ))}
              {people.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  Tambahkan teman dulu di step sebelumnya!
                </p>
              )}
            </div>
          </div>
      </div>

      <Button
        onClick={handleAddExpense}
        variant="default"
        className="w-full h-12 font-bold text-sm transition-all active:scale-95"
      >
        <Plus className="w-5 h-5 mr-2" />
        Tambah Item ke Daftar
      </Button>

      {lastAddedName && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-sm bg-success/10 px-3 py-2 animate-in fade-in slide-in-from-top-1 duration-200"
        >
          <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-success">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {lastAddedName} masuk daftar ({expenses.length} item)
            </span>
          </span>
          <button
            type="button"
            onClick={scrollToNewestItem}
            className="flex shrink-0 items-center gap-1 h-8 px-2 text-xs font-bold text-success cursor-pointer"
          >
            Lihat
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
