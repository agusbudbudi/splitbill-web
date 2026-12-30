import { formatToIDR } from "@/lib/utils";
import type { SubscriptionPackage } from "@/lib/types/subscription";

interface SubscriptionCardProps {
  pkg: SubscriptionPackage;
  isSelected: boolean;
  onSelect: (packageId: string) => void;
  disabled?: boolean;
}

const getDurationLabel = (months: number) =>
  months > 0 && months % 12 === 0 ? `${months / 12} tahun` : `${months} bulan`;

/** One selectable plan. Goes inside a radiogroup. */
export function SubscriptionCard({ pkg, isSelected, onSelect, disabled }: SubscriptionCardProps) {
  const hasDiscount = pkg.discountValue > 0;
  const months = pkg.durationMonths;

  return (
    <label className="relative flex cursor-pointer items-center gap-3 rounded-sm border border-slate-200 p-3 transition-colors hover:bg-slate-50 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
      <input
        type="radio"
        name="subscription-plan"
        value={pkg._id}
        checked={isSelected}
        onChange={() => onSelect(pkg._id)}
        disabled={disabled}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300 bg-white peer-checked:border-[6px] peer-checked:border-primary"
      />
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-bold text-foreground">{pkg.name}</span>
        <span className="block text-xs text-muted-foreground tabular-nums">
          {months > 1
            ? `${getDurationLabel(months)}, ${formatToIDR(Math.round(pkg.finalPrice / months))}/bulan`
            : months === 1 && getDurationLabel(months)}
        </span>
        {hasDiscount && (
          <span className="mt-1 inline-block whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
            Hemat {pkg.discountType === "percentage" ? `${pkg.discountValue}%` : formatToIDR(pkg.discountValue)}
          </span>
        )}
      </span>
      <span className="shrink-0 text-right tabular-nums">
        <span className="block text-base font-bold text-foreground">{formatToIDR(pkg.finalPrice)}</span>
        {hasDiscount && (
          <span className="block text-xs text-muted-foreground">
            <span className="sr-only">Harga normal </span>
            <span className="line-through">{formatToIDR(pkg.price)}</span>
          </span>
        )}
      </span>
    </label>
  );
}
