import { cn } from "@/lib/utils";
import type { SubscriptionPackage } from "@/lib/types/subscription";
import { SubscriptionCard } from "./SubscriptionCard";

const PULSE = "animate-pulse rounded-full bg-slate-200/80 motion-reduce:animate-none";

interface SubscriptionListProps {
  packages: SubscriptionPackage[];
  selectedId: string | null;
  onSelect: (packageId: string) => void;
  disabled?: boolean;
}

/** Plans to pick one from. */
export function SubscriptionList({ packages, selectedId, onSelect, disabled }: SubscriptionListProps) {
  return (
    <div role="radiogroup" aria-labelledby="plan-list-title" className="space-y-2">
      {packages.map((pkg) => (
        <SubscriptionCard
          key={pkg._id}
          pkg={pkg}
          isSelected={pkg._id === selectedId}
          onSelect={onSelect}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

export function SubscriptionListSkeleton() {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Memuat paket">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-sm border border-slate-200 p-3">
          <div className={cn("h-5 w-5 shrink-0", PULSE)} />
          <div className="flex-1 space-y-2 py-1">
            <div className={cn("h-3.5 w-24", PULSE)} />
            <div className={cn("h-3 w-32 max-w-full", PULSE)} />
          </div>
          <div className={cn("h-4 w-20", PULSE)} />
        </div>
      ))}
    </div>
  );
}

/** The plan with the biggest discount, or the first one when none has any. */
export const getDefaultPlanId = (packages: SubscriptionPackage[]): string | null =>
  packages.reduce<SubscriptionPackage | null>(
    (best, pkg) => (best && best.price - best.finalPrice >= pkg.price - pkg.finalPrice ? best : pkg),
    null,
  )?._id ?? null;
