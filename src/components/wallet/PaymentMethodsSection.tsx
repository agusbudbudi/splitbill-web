"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { SectionCard } from "@/components/ui/SectionCard";
import { DynamicFinLogo } from "@/components/wallet/DynamicFinLogo";
import { trackWallet } from "@/lib/gtag";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import type { PaymentMethod } from "@/store/useWalletStore";

const PaymentMethodRow = ({ method }: { method: PaymentMethod }) => {
  const [isCopied, setIsCopied] = useState(false);
  const logo = getProviderLogoInfo(method.providerName, method.type === "bank" ? "bank" : "ewallet");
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

  return (
    <li className="flex items-center gap-3 rounded-md border border-slate-200/80 bg-white p-3">
      <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[8px] bg-slate-50 p-1.5">
        {logo.slug ? (
          <DynamicFinLogo slug={logo.slug} aria-hidden className="h-full w-full" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.image} alt="" className="h-full w-full object-contain" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-muted-foreground">{method.providerName}</p>
        <p className="truncate text-base font-bold leading-snug text-foreground tabular-nums">{number}</p>
        <p className="truncate text-xs text-muted-foreground">a.n. {method.accountName}</p>
      </div>
      {number && (
        <button
          type="button"
          onClick={copy}
          aria-label={isCopied ? `Nomor ${method.providerName} tersalin` : `Salin nomor ${method.providerName}`}
          className={cn(
            // Fixed width: "Tersalin" is wider than "Salin" and would squeeze the number
            "relative flex h-10 w-[5.5rem] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full text-sm font-bold transition-colors after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] active:scale-95 focus-visible:outline-2 focus-visible:outline-primary",
            isCopied ? "bg-emerald-50 text-emerald-600" : "bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          {isCopied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {isCopied ? "Tersalin" : "Salin"}
        </button>
      )}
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
