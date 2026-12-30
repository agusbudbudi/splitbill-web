import { cn } from "@/lib/utils";
import type { Invoice } from "@/lib/types/invoice";

export function InvoiceStatusBadge({ status, className }: { status: Invoice["status"]; className?: string }) {
  const isPaid = status === "paid";

  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold",
        isPaid ? "bg-slate-100 text-slate-600" : "bg-amber-200/80 text-amber-800",
        className,
      )}
    >
      {isPaid ? "Lunas" : "Belum dibayar"}
    </span>
  );
}
