import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

/** An item or extra cost still needs a payer and/or people to split with. */
export const isIncomplete = (row: { who: string[]; paidBy: string }) =>
  row.who.length === 0 || !row.paidBy;

/**
 * Row treatment for an incomplete item: amber fill plus an amber bar on the
 * leading edge. The bar is a pseudo-element, so it never shifts the layout and
 * no shadow utility on the row can override it. The row needs no positioning
 * of its own; `relative` is included. The max-sm fill out-ranks a flat
 * SectionCard's mobile white background.
 */
export const INCOMPLETE_ROW_CLASS =
  "relative bg-amber-100/70 max-sm:bg-amber-100/70 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-amber-400 before:content-['']";

const missingLabel = ({ who, paidBy }: { who: string[]; paidBy: string }) => {
  if (!paidBy && who.length === 0) return "Pilih yang bayar & split";
  if (!paidBy) return "Pilih yang bayar";
  return "Pilih split dengan siapa";
};

export const IncompleteBadge = ({
  row,
  className,
}: {
  row: { who: string[]; paidBy: string };
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold text-amber-800",
      className,
    )}
  >
    <AlertTriangle className="w-3 h-3" />
    {missingLabel(row)}
  </span>
);
