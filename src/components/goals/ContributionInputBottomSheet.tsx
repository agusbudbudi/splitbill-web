"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { cn, getFriendAvatarUrl } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { useSharedGoalsStore, SharedGoal } from "@/store/useSharedGoalsStore";

interface ContributionInputBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  goal: SharedGoal;
}

type Errors = { member?: string; amount?: string };

export const ContributionInputBottomSheet = ({
  isOpen,
  onClose,
  goal,
}: ContributionInputBottomSheetProps) => {
  const { addContribution } = useSharedGoalsStore();

  const [memberId, setMemberId] = useState("");
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const reset = () => {
    setMemberId("");
    setAmount(0);
    setNote("");
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSave = () => {
    const next: Errors = {};
    if (!memberId) next.member = "Pilih siapa yang setor";
    if (amount <= 0) next.amount = "Isi nominal setorannya";
    setErrors(next);
    if (next.member || next.amount) {
      haptic("error");
      return;
    }

    addContribution(goal.id, { memberId, amount, note: note.trim() || undefined });
    haptic("medium");
    // No toast: the new row and the progress update right behind the sheet
    handleClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title="Tambah setoran"
      description={goal.name}
      footer={
        <Button onClick={handleSave} className="h-12 w-full text-base font-bold">
          Simpan setoran
        </Button>
      }
    >
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="mb-2 block px-1 text-sm font-bold text-foreground">Siapa yang setor?</legend>
          <div
            role="radiogroup"
            aria-label="Siapa yang setor"
            aria-invalid={errors.member ? true : undefined}
            aria-describedby={errors.member ? "contribution-member-error" : undefined}
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:flex-wrap"
          >
            {goal.members.map((m) => {
              const selected = memberId === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    haptic("light");
                    setMemberId(m);
                    setErrors((e) => ({ ...e, member: undefined }));
                  }}
                  className={cn(
                    "relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border pl-1 pr-3.5 text-xs font-semibold transition-colors after:absolute after:-inset-y-[6px] after:inset-x-0 after:content-['']",
                    selected
                      ? "border-primary bg-primary text-white"
                      : "border-slate-200 bg-white text-foreground hover:bg-slate-50",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getFriendAvatarUrl(m, 48)} alt="" className="h-6 w-6 rounded-full bg-slate-100" />
                  <span className="max-w-[9rem] truncate">{m}</span>
                </button>
              );
            })}
          </div>
          {errors.member && (
            <p id="contribution-member-error" role="alert" className="px-1 text-xs text-destructive">
              {errors.member}
            </p>
          )}
        </fieldset>

        <Field id="contribution-amount" label="Nominal" error={errors.amount}>
          <CurrencyInput
            id="contribution-amount"
            value={amount}
            onChange={(val) => {
              setAmount(val || 0);
              setErrors((e) => ({ ...e, amount: undefined }));
            }}
            placeholder="Rp 0"
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            className={cn("font-bold", errors.amount && "border-destructive")}
            {...fieldErrorProps("contribution-amount", errors.amount)}
          />
        </Field>

        <Field id="contribution-note" label="Catatan" optional>
          <Input
            id="contribution-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="Contoh: Dari bonus akhir tahun"
            enterKeyHint="done"
            autoComplete="off"
          />
        </Field>
      </div>
    </BottomSheet>
  );
};
