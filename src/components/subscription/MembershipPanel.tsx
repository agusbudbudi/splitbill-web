"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { OrderMiniIcon, VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { ActiveSubscriptionCard } from "@/components/subscription/ActiveSubscriptionCard";
import { Button } from "@/components/ui/Button";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { SectionNavRow } from "@/components/ui/SectionNavRow";
import { getCurrentUser, type User } from "@/lib/api/auth";
import { getAccessToken } from "@/lib/auth/tokens";
import { cn, formatDate } from "@/lib/utils";

const PULSE = "animate-pulse rounded-full bg-slate-200/80 motion-reduce:animate-none";

const FEATURES: { label: string; free: string | boolean; vip: string | boolean }[] = [
  { label: "Scan struk AI", free: "5x", vip: "Tanpa batas" },
  { label: "Riwayat transaksi", free: "7 hari", vip: "Selamanya" },
  { label: "Tanpa iklan", free: false, vip: true },
  { label: "Support prioritas", free: false, vip: true },
  { label: "Badge VIP", free: false, vip: true },
];

const FeatureValue = ({ value }: { value: string | boolean }) => {
  if (typeof value === "string") return value;
  const Icon = value ? Check : X;
  return (
    <>
      <Icon
        className={cn("mx-auto h-4 w-4", value ? "text-emerald-600" : "text-slate-400")}
        strokeWidth={3}
        aria-hidden
      />
      <span className="sr-only">{value ? "Ya" : "Tidak"}</span>
    </>
  );
};

/** What free and VIP each include; the VIP column is tinted and outlined. */
const FeatureComparison = () => (
  <SectionCard className="space-y-3 p-4">
    <h2 id="vip-comparison-title" className="text-base font-bold text-foreground">
      Bedanya gratis dan VIP
    </h2>
    <table aria-labelledby="vip-comparison-title" className="w-full table-fixed border-separate border-spacing-0 text-sm">
      <thead>
        <tr className="text-xs">
          <th scope="col" className="w-[42%] py-2 text-left font-medium text-muted-foreground">
            Fitur
          </th>
          <th scope="col" className="py-2 text-center font-medium text-muted-foreground">
            Gratis
          </th>
          <th scope="col" className="w-[34%] rounded-t-sm border border-b-0 border-primary bg-primary/5 py-2 text-center font-bold text-primary">
            VIP
          </th>
        </tr>
      </thead>
      <tbody>
        {FEATURES.map(({ label, free, vip }, i) => (
          <tr key={label} className="*:border-t *:border-slate-100 *:py-3">
            <th scope="row" className="pr-2 text-left font-medium text-foreground">
              {label}
            </th>
            <td className="px-1 text-center text-muted-foreground">
              <FeatureValue value={free} />
            </td>
            <td
              className={cn(
                // The divider is drawn inside the cell: as a border it would cut into the outline
                "relative border-x border-t-0! border-x-primary! bg-primary/5 px-1 text-center font-semibold text-foreground before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-slate-100 before:content-['']",
                i === FEATURES.length - 1 && "rounded-b-sm border-b border-b-primary!",
              )}
            >
              <FeatureValue value={vip} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </SectionCard>
);

/** Invites to buy a package: never had one, or the last one ran out. */
const UpgradeCard = ({ user }: { user: User }) => {
  const isExpired = user.subscriptionStatus === "expired";

  return (
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <VipMiniIcon className="h-12 w-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold text-foreground">{isExpired ? "Masa VIP berakhir" : "Upgrade ke VIP"}</h1>
          <p className="text-xs text-muted-foreground">
            {!isExpired
              ? "Scan struk tanpa batas, tanpa iklan"
              : user.subscriptionExpiry
                ? `Paket kamu habis ${formatDate(user.subscriptionExpiry)}`
                : "Perpanjang biar scan AI tetap jalan"}
          </p>
        </div>
      </div>
      <Button asChild className="h-12 w-full font-bold">
        <Link href="/subscription">{isExpired ? "Perpanjang VIP" : "Lihat paket VIP"}</Link>
      </Button>
    </SectionCard>
  );
};

const MembershipSkeleton = () => (
  <div className={cn("space-y-4", FLAT_GAP)} aria-busy="true" aria-label="Memuat status VIP">
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <div className={cn("h-12 w-12 shrink-0", PULSE)} />
        <div className="flex-1 space-y-2">
          <div className={cn("h-4 w-36", PULSE)} />
          <div className={cn("h-3 w-48 max-w-full", PULSE)} />
        </div>
      </div>
      <div className={cn(PULSE, "h-12 w-full rounded-sm")} />
    </SectionCard>
    <SectionCard className="space-y-3 p-4">
      <div className={cn("h-4 w-44", PULSE)} />
      {FEATURES.map(({ label }) => (
        <div key={label} className="flex items-center justify-between py-2">
          <div className={cn("h-3 w-28", PULSE)} />
          <div className={cn("h-3 w-10", PULSE)} />
          <div className={cn("h-3 w-16", PULSE)} />
        </div>
      ))}
    </SectionCard>
  </div>
);

export function MembershipPanel() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [hasError, setHasError] = useState(false);
  /** Bumped by "Coba lagi" to load again. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!getAccessToken()) {
      router.push("/login?redirect=/member/membership");
      return;
    }

    let ignore = false;
    getCurrentUser()
      .then((data) => {
        if (!ignore) setUser(data);
      })
      .catch((err) => {
        console.error("Failed to load membership:", err);
        if (!ignore) setHasError(true);
      });
    return () => {
      ignore = true;
    };
  }, [router, attempt]);

  const retry = () => {
    setHasError(false);
    setAttempt((n) => n + 1);
  };

  const renderContent = () => {
    if (hasError) {
      return (
        <SectionCard className="flex flex-col items-center px-6 py-10 text-center">
          <BillNotFoundSpot className="h-28 w-28" />
          <h1 className="mt-2 text-lg font-bold text-foreground">Gagal memuat status VIP</h1>
          <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">Cek koneksi internet kamu, lalu coba lagi.</p>
          <Button onClick={retry} className="mt-5 h-12 w-full max-w-[300px] font-bold">
            Coba lagi
          </Button>
        </SectionCard>
      );
    }

    if (!user) return <MembershipSkeleton />;

    return (
      <div className={cn("space-y-4", FLAT_GAP)}>
        {user.subscriptionStatus === "active" ? <ActiveSubscriptionCard user={user} /> : <UpgradeCard user={user} />}
        <FeatureComparison />
        <SectionNavRow
          href="/member/orders"
          icon={<OrderMiniIcon className="h-7 w-7 shrink-0" />}
          title="Pesanan saya"
          description="Cek status dan riwayat pembayaran"
        />
      </div>
    );
  };

  return (
    <div className={cn("space-y-3", MEMBER_PANEL_BLEED)}>
      <PanelBackButton fallbackHref="/member/profile" />
      <FlatSectionsProvider>{renderContent()}</FlatSectionsProvider>
    </div>
  );
}
