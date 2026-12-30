"use client";

import React from "react";
import { Plus } from "lucide-react";
import { EmptyWalletSpot } from "@/components/illustrations/spot/EmptyWalletSpot";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { SectionCard } from "@/components/ui/SectionCard";
import { AddPaymentMethodBottomSheet } from "@/components/wallet/AddPaymentMethodBottomSheet";
import { ProviderLogo } from "@/components/wallet/ProviderLogo";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import type { PaymentMethod as InvoicePaymentMethod } from "@/lib/types/invoice";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { toWalletMethod } from "@/lib/utils/invoice";
import { useWalletStore, type PaymentMethod } from "@/store/useWalletStore";
import { TARGET, type InvoiceSheetProps } from "../blocker";

const toInvoiceMethod = (method: PaymentMethod): InvoicePaymentMethod => {
  const logo = getProviderLogoInfo(method.providerName, method.type === "bank" ? "bank" : "ewallet");
  return {
    id: method.id,
    name: method.accountName,
    type: method.type === "bank" ? "bank" : "ewallet",
    bankName: method.providerName,
    accountNumber: method.accountNumber,
    phone: method.phoneNumber,
    logo: logo.slug ?? logo.image,
  };
};

export function Step4Payment({ sheet, onSheetChange }: InvoiceSheetProps) {
  const { currentInvoice, togglePaymentMethod } = useInvoiceStore();
  const { paymentMethods: walletMethods } = useWalletStore();

  const selected = currentInvoice.paymentMethods ?? [];
  // Picked earlier but no longer in the wallet: still on the invoice, so keep it deselectable
  const removedFromWallet = selected
    .filter((method) => !walletMethods.some((m) => m.id === method.id))
    .map(toWalletMethod);
  const methods = [...walletMethods, ...removedFromWallet];

  const handleAdded = (id: string) => {
    const added = useWalletStore.getState().paymentMethods.find((m) => m.id === id);
    if (added) togglePaymentMethod(toInvoiceMethod(added));
  };

  return (
    <>
      <SectionCard id={TARGET.methods} className="space-y-3 p-3">
        <div className="space-y-0.5 px-1 pt-1">
          <h2 className="text-base font-bold text-foreground">Bayar ke mana?</h2>
          <p className="text-xs text-muted-foreground">Yang kamu pilih tampil di invoice. Boleh lebih dari satu.</p>
        </div>

        {methods.length > 0 ? (
          <ul className="space-y-2">
            {methods.map((method) => {
              const isSelected = selected.some((m) => m.id === method.id);
              return (
                <li key={method.id}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors",
                      isSelected ? "border-primary bg-primary/5" : "border-slate-200/80 bg-white hover:bg-slate-50",
                    )}
                  >
                    <ProviderLogo method={method} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">{method.providerName}</span>
                      <span className="block truncate text-sm font-medium text-foreground tabular-nums">
                        {method.accountNumber || method.phoneNumber}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">a.n. {method.accountName}</span>
                    </span>
                    <Checkbox
                      checked={isSelected}
                      onChange={() => {
                        haptic();
                        togglePaymentMethod(toInvoiceMethod(method));
                      }}
                    />
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-1.5 px-6 py-2 text-center">
            <EmptyWalletSpot className="mb-1 h-24 w-24" />
            <p className="text-sm font-bold text-foreground">Belum ada rekening tersimpan</p>
            <p className="max-w-[260px] text-xs text-muted-foreground">
              Tambah rekening atau e-wallet biar penerima tau harus transfer ke mana.
            </p>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={() => onSheetChange("method")}
          className="h-12 w-full border-slate-200 font-bold shadow-none"
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden />
          Tambah rekening atau e-wallet
        </Button>
      </SectionCard>

      <AddPaymentMethodBottomSheet
        isOpen={sheet === "method"}
        onClose={() => onSheetChange(null)}
        onMethodAdded={handleAdded}
      />
    </>
  );
}
