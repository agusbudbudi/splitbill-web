import Link from "next/link";
import { VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { OrderInfoRow } from "@/components/profile/orders/OrderInfo";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/SectionCard";
import type { User } from "@/lib/api/auth";
import { formatDate } from "@/lib/utils";

/** The running VIP package: which one, until when, and renewing it. */
export function ActiveSubscriptionCard({ user }: { user: User }) {
  return (
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <VipMiniIcon className="h-12 w-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <h1 className="line-clamp-2 break-words text-lg font-bold text-foreground">
            {user.subscriptionPlan || "Paket VIP"}
          </h1>
          <p className="text-xs text-muted-foreground">Paket VIP kamu sekarang</p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
          Aktif
        </span>
      </div>

      {(user.order?.paidAt || user.subscriptionExpiry) && (
        <dl className="space-y-2.5 border-t border-slate-100 pt-4">
          {user.order?.paidAt && <OrderInfoRow label="Dibeli">{formatDate(user.order.paidAt)}</OrderInfoRow>}
          {user.subscriptionExpiry && (
            <OrderInfoRow label="Berlaku sampai">
              <span className="font-bold">{formatDate(user.subscriptionExpiry)}</span>
            </OrderInfoRow>
          )}
        </dl>
      )}

      <Button asChild variant="outline" className="h-12 w-full border-slate-200 font-bold text-primary shadow-none">
        <Link href="/subscription">Perpanjang VIP</Link>
      </Button>
    </SectionCard>
  );
}
