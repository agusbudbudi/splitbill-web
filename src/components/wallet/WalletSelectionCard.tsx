"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { PaymentMethod } from "@/store/useWalletStore";
import { WalletIdentity } from "./WalletIdentity";

interface WalletSelectionCardProps {
  method: PaymentMethod;
  isSelected: boolean;
  onClick: () => void;
}

/** Selectable wallet in a horizontal picker. Same look as the add-form preview ("Begini teman kamu lihat"). */
export const WalletSelectionCard = ({
  method,
  isSelected,
  onClick,
}: WalletSelectionCardProps) => {
  const isBank = method.type === "bank";

  return (
    <Card
      onClick={onClick}
      role="checkbox"
      aria-checked={isSelected}
      aria-label={`${method.providerName} a.n. ${method.accountName}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "relative flex w-[48vw] max-w-[190px] sm:w-[180px] shrink-0 rounded-sm border bg-white p-3 transition-all active:scale-[0.98] select-none cursor-pointer shadow-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
        isSelected ? "border-emerald-500/60 bg-emerald-50/40" : "border-slate-200 hover:border-slate-300",
      )}
    >
      <WalletIdentity
        providerName={method.providerName}
        type={isBank ? "bank" : "ewallet"}
        number={isBank ? method.accountNumber : method.phoneNumber}
        accountName={method.accountName}
        className="flex-1"
        compact
      />

      {/* Selected: a green disc with a white tick; unselected: an empty ring */}
      <span
        className={cn(
          "absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full transition-colors",
          isSelected ? "bg-emerald-500 text-white animate-in zoom-in duration-200" : "border-2 border-slate-200",
        )}
      >
        {isSelected && <Check className="h-3 w-3" strokeWidth={3.5} />}
      </span>
    </Card>
  );
};
