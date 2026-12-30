"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ScanAiMiniIcon, VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { ScanLockedSpot } from "@/components/illustrations/spot/ScanLockedSpot";
import { ScanReceiptSpot } from "@/components/illustrations/spot/ScanReceiptSpot";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/stores/authStore";
import { getGuestScanQuota, GUEST_LIMIT } from "@/lib/utils/guestQuota";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/SectionCard";
import { trackSubscription } from "@/lib/gtag";

interface AIScanQuotaBannerProps {
  className?: string;
  showRedirect?: boolean;
  /**
   * "card"   – standalone "start a split bill" card (default)
   *            Self-contained; reads data from authStore + localStorage.
   * "strip"  – compact full-width strip; reads data from authStore + localStorage.
   */
  variant?: "card" | "strip";
}

// ─────────────────────────────────────────────────────────────────────────────
// "card" variant — self-contained: start a split bill, with the scan quota left.
// ─────────────────────────────────────────────────────────────────────────────
const CardVariant = ({
  className,
  showRedirect = false,
}: {
  className?: string;
  showRedirect?: boolean;
}) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isSubscribed = user?.subscriptionStatus === "active";
  const freeScanCount = user?.freeScanCount ?? 0;

  // Only read localStorage after mount to prevent SSR/client mismatch
  const guestQuota = (!isAuthenticated && mounted) ? getGuestScanQuota() : null;
  const guestRemaining = guestQuota?.remaining ?? GUEST_LIMIT;

  const effectiveCount = isAuthenticated ? freeScanCount : guestRemaining;
  const isExhausted = !isSubscribed && effectiveCount <= 0;

  // Guest quota exhausted — barrier screen at the scan flow already handles
  // the login/register nudge, so stay hidden here.
  if (!isAuthenticated && isExhausted) return null;

  // Out of quota still leaves two ways forward: upgrade, or type items by hand
  if (isExhausted) {
    return (
      <SectionCard className={cn("space-y-4 p-4", className)}>
        <div className="flex items-center gap-3">
          <ScanLockedSpot className="h-16 w-16" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <h2 className="text-base font-bold text-foreground">Kuota scan kamu udah habis</h2>
            <p className="text-xs text-muted-foreground">
              Upgrade ke VIP buat scan tanpa batas, atau isi item-nya manual.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            asChild
            variant="outline"
            className="h-12 border-slate-200 px-3 font-bold text-foreground"
          >
            <Link href="/split-bill?step=1">Isi manual</Link>
          </Button>
          <Button
            onClick={() => {
              trackSubscription.premiumFeatureClick("ai_scan_quota_barrier");
              router.push("/subscription");
            }}
            className="h-12 px-3 font-bold"
          >
            Upgrade ke VIP
          </Button>
        </div>
      </SectionCard>
    );
  }

  return (
    <SectionCard className={cn("space-y-4 p-4", className)}>
      <div className="flex items-center gap-3">
        <ScanReceiptSpot className="h-16 w-16" />
        <div className="min-w-0 flex-1 space-y-0.5">
          <h2 className="text-base font-bold text-foreground">Mulai split bill baru</h2>
          <p className="text-xs text-muted-foreground">
            Foto struk, AI baca item dan harganya
          </p>
          <p className="flex items-center gap-1 pt-1 text-xs font-semibold text-foreground">
            {isSubscribed ? (
              <VipMiniIcon className="h-4 w-4" />
            ) : (
              <ScanAiMiniIcon className="h-4 w-4" hue="violet" />
            )}
            {isSubscribed ? "Scan tanpa batas" : `Sisa ${effectiveCount}x scan gratis`}
          </p>
        </div>
      </div>
      {showRedirect && (
        <Button asChild className="h-12 w-full font-bold">
          <Link href="/split-bill?step=1">Mulai split bill</Link>
        </Button>
      )}
    </SectionCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// "strip" variant is self-contained: it reads data from stores itself.
// Placed directly below a section header to give a "nempel" / attached feel.
// ─────────────────────────────────────────────────────────────────────────────
const StripVariant = ({ className }: { className?: string }) => {
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isSubscribed = user?.subscriptionStatus === "active";
  const freeScanCount = user?.freeScanCount;

  // Only read localStorage after mount to prevent SSR/client mismatch
  const guestQuota = (!isAuthenticated && mounted) ? getGuestScanQuota() : null;
  const guestRemaining = guestQuota?.remaining ?? GUEST_LIMIT;

  // Hide if user is authenticated but quota data not yet loaded
  if (isAuthenticated && freeScanCount === undefined) return null;
  // Hide if authenticated + quota exhausted (barrier screen handles this)
  if (isAuthenticated && !isSubscribed && (freeScanCount ?? 0) <= 0) return null;

  const effectiveCount = isAuthenticated ? (freeScanCount ?? 0) : guestRemaining;
  const isExhausted = !isAuthenticated && guestRemaining <= 0;
  // Hide when exhausted — barrier screen already shows the empty-state message
  if (isExhausted) return null;

  const label = isSubscribed
    ? "Scan struk tanpa batas"
    : effectiveCount >= 5
      ? `Ada ${effectiveCount}x scan gratis buat kamu`
      : isExhausted
        ? "Scan habis, input manual dulu ya"
        : `Sisa ${effectiveCount}x scan gratis`;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-3 py-2",
        isSubscribed
          ? "bg-gradient-to-r from-primary/60 to-violet-600 border-b border-primary/20"
          : isExhausted
            ? "bg-rose-50 border border-rose-100"
            : "bg-primary/10",
        className
      )}
    >
      {isSubscribed ? (
        // White disc keeps the violet icon readable on the VIP gradient
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white">
          <ScanAiMiniIcon className="h-4 w-4" hue="violet" />
        </span>
      ) : (
        <ScanAiMiniIcon className="h-5 w-5" hue="violet" />
      )}
      <span
        className={cn(
          "text-xs font-semibold tracking-tight flex-1",
          isSubscribed
            ? "text-white"
            : isExhausted
              ? "text-rose-600"
              : "text-primary"
        )}
      >
        {label}
      </span>
      {/* Badge */}
      <span
        className={cn(
          "shrink-0 flex items-center gap-1 text-[10px] font-bold leading-none px-2 py-1 rounded-full",
          isSubscribed ? "bg-white/20 text-white" : "bg-primary text-white"
        )}
      >
        {isSubscribed ? (
          <>
            <VipMiniIcon className="w-2.5 h-2.5" />
            <span>VIP</span>
          </>
        ) : (
          <span>Gratis</span>
        )}
      </span>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main export — both variants are self-contained (read from authStore)
// ─────────────────────────────────────────────────────────────────────────────
export const AIScanQuotaBanner = ({
  className,
  showRedirect = false,
  variant = "card",
}: AIScanQuotaBannerProps) => {
  // ── Strip variant ──────────────────────────────────────────────────────────
  if (variant === "strip") {
    return <StripVariant className={className} />;
  }

  // ── Card variant (default) — self-contained ────────────────────────────────
  return <CardVariant className={className} showRedirect={showRedirect} />;
};
