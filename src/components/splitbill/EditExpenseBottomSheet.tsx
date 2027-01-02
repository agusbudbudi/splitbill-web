"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PersonSelector } from "@/components/splitbill/PersonSelector";
import { useSplitBillStore, Expense } from "@/store/useSplitBillStore";
import { Check, Save, Trash2 } from "lucide-react";
import { formatToIDR } from "@/lib/utils";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { haptic } from "@/lib/utils/haptics";

interface EditExpenseBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  expenseId: string | null;
}

export const EditExpenseBottomSheet = ({
  isOpen,
  onClose,
  expenseId,
}: EditExpenseBottomSheetProps) => {
  const { people, expenses, updateExpense, removeExpense } =
    useSplitBillStore();
  const [expense, setExpense] = useState<Expense | null>(null);

  // Local state for form
  const [item, setItem] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [selectedWho, setSelectedWho] = useState<string[]>([]);
  const [paidBy, setPaidBy] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    if (isOpen && expenseId) {
      const found = expenses.find((e) => e.id === expenseId);
      if (found) {
        setExpense(found);
        setItem(found.item);
        setAmountStr(formatToIDR(found.amount));
        setSelectedWho(found.who);
        setPaidBy(found.paidBy);
      }
    }
  }, [isOpen, expenseId, expenses]);

  const handleToggleWho = (name: string) => {
    haptic();
    setSelectedWho((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleSave = () => {
    if (!expenseId) return;

    const amount = parseFloat(amountStr.replace(/[^0-9]/g, "")) || 0;

    if (!item || amount <= 0 || selectedWho.length === 0 || !paidBy) {
      haptic("error");
      toast.error("Lengkapi nama, jumlah, yang bayar, dan split dulu ya");
      return;
    }

    updateExpense(expenseId, {
      item,
      amount,
      who: selectedWho,
      paidBy,
    });

    onClose();
  };

  const handleDelete = () => {
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (expenseId) {
      removeExpense(expenseId);
      setIsConfirmOpen(false);
      onClose();
    }
  };

  const amount = parseFloat(amountStr.replace(/[^0-9]/g, "")) || 0;

  return (
    <>
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Edit item"
      headerAction={
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Hapus item"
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
          <label htmlFor="edit-expense-name" className="px-1 text-sm font-bold">Nama item</label>
          <Input
            id="edit-expense-name"
            placeholder="Contoh: Makan malam, Tiket bioskop"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            className="text-base sm:text-sm"
            enterKeyHint="next"
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="edit-expense-amount" className="px-1 text-sm font-bold">Jumlah (Rp)</label>
          <Input
            id="edit-expense-amount"
            placeholder="Contoh: 50.000"
            value={amountStr}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, "");
              setAmountStr(val ? formatToIDR(parseInt(val)) : "");
            }}
            className="text-base font-bold text-primary sm:text-sm"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
          />
          <p className="px-1 text-xs text-muted-foreground">
            Diskon atau potongan? Tambahkan di Biaya Tambahan.
          </p>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <label className="px-1 text-sm font-bold">Dibayar oleh <span className="font-normal text-muted-foreground">(yang nalangin bayar)</span></label>
          <div className="flex flex-wrap gap-4">
            {people.map((name) => (
              <PersonSelector
                key={name}
                name={name}
                isSelected={paidBy === name}
                onClick={(n) => {
                  haptic();
                  setPaidBy(n);
                }}
                size="md"
              />
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between px-1">
            <label className="text-sm font-bold">Split dengan <span className="font-normal text-muted-foreground">(yang makan item ini)</span></label>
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
            {people.map((name) => (
              <PersonSelector
                key={name}
                name={name}
                isSelected={selectedWho.includes(name)}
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
      title="Hapus item ini?"
      description="Itemnya bakal hilang dari split bill ini."
      confirmText="Ya, hapus"
      tone="danger"
    />
    </>
  );
};
