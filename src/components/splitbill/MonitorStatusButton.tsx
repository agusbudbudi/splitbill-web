"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PaymentStatusMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import { useCollectMoneyStore } from "@/store/useCollectMoneyStore";
import { useWalletStore } from "@/store/useWalletStore";
import { trackSplitBill } from "@/lib/gtag";
import { SettlementInstruction } from "@/hooks/useBillCalculations";

interface MonitorStatusButtonProps {
  billId?: string;
  activityName?: string;
  settlementInstructions: SettlementInstruction[];
  selectedPaymentMethodIds: string[];
  disabled?: boolean;
  className?: string;
}

export const MonitorStatusButton: React.FC<MonitorStatusButtonProps> = ({
  billId,
  activityName,
  settlementInstructions,
  selectedPaymentMethodIds,
  disabled = false,
  className,
}) => {
  const router = useRouter();
  // Pending until the collection page has opened
  const [isOpening, startOpening] = useTransition();
  const openCollection = () => startOpening(() => router.push("/collect-money?autoOpen=true"));
  const { paymentMethods: storePaymentMethods } = useWalletStore();

  const handleClick = () => {
    if (disabled) return;
    trackSplitBill.monitorStatus(billId);
    const collections = useCollectMoneyStore.getState().collections;

    // 1. If we have a billId, check if it already has a collection
    if (billId) {
      const existingCollection = collections.find((c) => c.sourceId === billId);
      if (existingCollection) {
        useCollectMoneyStore.getState().setActiveCollection(existingCollection.id);
        openCollection();
        toast.success("Membuka status bayar");
        return;
      }
    }

    // 2. If no existing collection or no billId (unsaved draft), create new
    if (settlementInstructions.length === 0) {
      toast.success("Semua orang sudah lunas");
      return;
    }

    const payers = settlementInstructions.map((inst) => ({
      name: inst.from,
      amount: inst.amount,
      transferTo: inst.to,
    }));

    const finalPaymentMethodIds =
      selectedPaymentMethodIds.length > 0
        ? selectedPaymentMethodIds
        : storePaymentMethods.map((m) => m.id);

    useCollectMoneyStore
      .getState()
      .createCollection(activityName || "Split Bill", payers, finalPaymentMethodIds, billId);

    openCollection();
    toast.success("Pantauan status bayar dibuat");
  };

  // A list row (icon, label, hint, chevron); the parent supplies the card or
  // section around it
  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isOpening}
      className={cn(
        "flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 cursor-pointer",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
    >
      <PaymentStatusMiniIcon className="h-9 w-9" hue="green" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-foreground">Pantau status bayar</span>
        <span className="block text-xs text-muted-foreground">
          Tandai siapa aja yang udah transfer
        </span>
      </span>
      {isOpening ? (
        <Spinner className="h-5 w-5 text-muted-foreground" />
      ) : (
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      )}
    </button>
  );
};
