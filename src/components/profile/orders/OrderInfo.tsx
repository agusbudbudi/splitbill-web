"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import type { Order } from "@/lib/types/subscription";
import { cn, formatToIDR } from "@/lib/utils";
import { getOrderTotal } from "./orderDisplay";

/** Label left, value right. Goes inside a <dl>. */
export const OrderInfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-4 text-sm">
    <dt className="shrink-0 text-muted-foreground">{label}</dt>
    <dd className="min-w-0 break-words text-right font-medium text-foreground tabular-nums">{children}</dd>
  </div>
);

/** Package price, admin fee when there is one, and the total. */
export const PaymentBreakdown = ({ order }: { order: Order }) => {
  const fee = Number(order.qrisData?.fee) || 0;

  return (
    <dl className="space-y-2.5">
      <OrderInfoRow label="Harga paket">{formatToIDR(order.qrisData?.amount || order.amount)}</OrderInfoRow>
      {fee > 0 && <OrderInfoRow label="Biaya admin">{formatToIDR(fee)}</OrderInfoRow>}
      <div className="border-t border-slate-100 pt-2.5">
        <OrderInfoRow label="Total">
          <span className="font-bold">{formatToIDR(getOrderTotal(order))}</span>
        </OrderInfoRow>
      </div>
    </dl>
  );
};

export const CopyOrderId = ({ orderId }: { orderId: string }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(orderId);
      setIsCopied(true);
    } catch {
      toast.error("Gagal menyalin ID. Coba lagi.");
    }
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">ID pesanan</p>
        <p className="break-all text-sm font-medium text-foreground">{orderId}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        className={cn(
          "relative flex h-8 w-[5.5rem] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full text-xs font-bold transition-colors after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-primary",
          isCopied ? "bg-emerald-50 text-emerald-600" : "bg-primary/5 text-primary hover:bg-primary/10",
        )}
      >
        {isCopied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
        <span aria-live="polite">{isCopied ? "Tersalin" : "Salin"}</span>
      </button>
    </div>
  );
};
