"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { SectionCard } from "@/components/ui/SectionCard";
import { ProviderLogo } from "@/components/wallet/ProviderLogo";
import { trackWallet } from "@/lib/gtag";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import type { PaymentMethod } from "@/store/useWalletStore";

const COPY_PILL = "flex h-10 w-[5.5rem] shrink-0 items-center justify-center gap-1 rounded-full text-sm font-bold";

interface PaymentMethodRowProps {
  method: Omit<PaymentMethod, "id">;
  /** Add form: "Salin" is only drawn, and empty fields show a pale placeholder. */
  preview?: boolean;
}

/** One account or e-wallet, as friends see it. An `<li>`: put it inside a `<ul>`. */
export const PaymentMethodRow = ({ method, preview }: PaymentMethodRowProps) => {
  const [isCopied, setIsCopied] = useState(false);
  const number = method.accountNumber || method.phoneNumber || "";

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
    } catch {
      toast.error("Gagal menyalin nomor");
      return;
    }
    haptic();
    trackWallet.copyAccount(method.providerName);
    setIsCopied(true);
  };

  const empty = "text-muted-foreground/50";
  const numberPlaceholder = method.type === "bank" ? "••••••••••" : "08••••••••••";

  return (
    <li className="flex items-center gap-3 rounded-md border border-slate-200/80 bg-white p-3">
      <ProviderLogo method={method} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-muted-foreground">{method.providerName || (preview && "Nama bank")}</p>
        <p className={cn("truncate text-base font-bold leading-snug tabular-nums", preview && !number ? empty : "text-foreground")}>
          {number || (preview && numberPlaceholder)}
        </p>
        <p className={cn("truncate text-xs", preview && !method.accountName ? empty : "text-muted-foreground")}>
          a.n. {method.accountName || (preview && "Nama pemilik")}
        </p>
      </div>
      {preview ? (
        <span aria-hidden className={cn(COPY_PILL, "bg-primary/10 text-primary")}>
          <Copy className="h-4 w-4" />
          Salin
        </span>
      ) : number ? (
        <button
          type="button"
          onClick={copy}
          aria-label={isCopied ? `Nomor ${method.providerName} tersalin` : `Salin nomor ${method.providerName}`}
          className={cn(
            // Fixed width: "Tersalin" is wider than "Salin" and would squeeze the number
            COPY_PILL,
            "relative cursor-pointer transition-colors after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] active:scale-95 focus-visible:outline-2 focus-visible:outline-primary",
            isCopied ? "bg-emerald-50 text-emerald-600" : "bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          {isCopied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {isCopied ? "Tersalin" : "Salin"}
        </button>
      ) : null}
    </li>
  );
};

/** "Metode pembayaran" on the split bill and invoice pages. Renders nothing without methods. */
export function PaymentMethodsSection({ methods, className }: { methods: PaymentMethod[]; className?: string }) {
  if (methods.length === 0) return null;

  return (
    <SectionCard className={cn("space-y-3 p-3", className)}>
      <h2 className="px-1 text-base font-bold text-foreground">Metode pembayaran</h2>
      <ul className="space-y-2">
        {methods.map((method) => (
          <PaymentMethodRow key={method.id} method={method} />
        ))}
      </ul>
    </SectionCard>
  );
}
