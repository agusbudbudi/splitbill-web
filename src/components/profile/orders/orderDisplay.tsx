import { OrderMiniIcon, VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import type { Order } from "@/lib/types/subscription";
import { cn } from "@/lib/utils";

const STATUS: Record<Order["status"], { label: string; className: string }> = {
  paid: { label: "Lunas", className: "bg-slate-100 text-slate-600" },
  pending: { label: "Belum dibayar", className: "bg-amber-200/80 text-amber-800" },
  expired: { label: "Kedaluwarsa", className: "bg-slate-100 text-slate-600" },
  failed: { label: "Gagal", className: "bg-destructive/10 text-destructive" },
};

export function OrderStatusBadge({ status }: { status: Order["status"] }) {
  // A status this version doesn't know yet still shows, as it came
  const { label, className } = STATUS[status] ?? { label: status, className: "bg-slate-100 text-slate-600" };

  return (
    <span
      className={cn("inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold", className)}
    >
      {label}
    </span>
  );
}

export function OrderIcon({ type, className }: { type: Order["type"]; className?: string }) {
  return type === "subscription" ? (
    <VipMiniIcon className={className} />
  ) : (
    <OrderMiniIcon className={className} />
  );
}

export const getOrderName = (order: Order): string => order.snapshot?.name || "Paket langganan";

/** What the user pays, admin fee included when it is known. */
export const getOrderTotal = (order: Order): number =>
  order.totalPayment || order.qrisData?.total_payment || order.amount;
