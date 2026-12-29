"use client";

import React, { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import {
  CheckCircle2,
  History,
  Gift,
  Loader2,
  Check,
  ChevronRight,
} from "lucide-react";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { scanReceipt, classifyScanError, ReceiptScanResult, ReceiptItem } from "@/lib/AIService";
import { ScanSessionModal, type ScanFailureKind } from "@/components/splitbill/ScanSessionModal";
import { useAuthStore } from "@/lib/stores/authStore";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
// Removed unused FeatureBanner import

import { AIScanQuotaBanner } from "@/components/ui/AIScanQuotaBanner";
import { trackSplitBill, trackSubscription, type AIScanErrorType } from "@/lib/gtag";
import { AuthModal } from "@/components/auth/AuthModal";

import { AIScanBenefits } from "@/components/ui/AIScanBenefits";
import { GUEST_LIMIT, getGuestScanQuota, incrementGuestScanCount, markGuestQuotaExhausted } from "@/lib/utils/guestQuota";
import { formatToIDR, getDefaultActivityName } from "@/lib/utils";
import { compressImageFile } from "@/lib/utils/imageCompress";
import { ReceiptImagePicker } from "@/components/splitbill/ReceiptImagePicker";
import { CheckMiniIcon, ScanAiMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { PersonSelector } from "@/components/splitbill/PersonSelector";
import { haptic } from "@/lib/utils/haptics";
import { ScanLockedSpot } from "@/components/illustrations/spot/ScanLockedSpot";
import { AIScanFormSkeleton } from "@/components/splitbill/AIScanFormSkeleton";

/**
 * Shown when the scan quota is used up: illustration, plain explanation, the
 * one action that unlocks scanning, and a way out to manual input.
 */
/** Id that ties one imported scan's items to its receipt total. */
const newScanId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function ScanQuotaBarrier({
  title,
  body,
  action,
  onManualClick,
}: {
  title: string;
  body: React.ReactNode;
  action: React.ReactNode;
  onManualClick?: () => void;
}) {
  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex flex-col items-center px-2 pt-2 text-center">
        <ScanLockedSpot className="h-24 w-24" />
        <h3 className="mt-3 text-lg font-bold text-foreground text-balance">{title}</h3>
        <p className="mt-1 max-w-[320px] text-sm leading-relaxed text-muted-foreground">{body}</p>
        <div className="mt-5 w-full space-y-2">
          {action}
          {onManualClick && (
            <Button
              type="button"
              variant="ghost"
              onClick={onManualClick}
              className="h-11 w-full text-sm font-semibold text-primary hover:bg-primary/5"
            >
              Input manual aja
            </Button>
          )}
        </div>
      </div>
      <AIScanBenefits />
    </div>
  );
}

export const AIScanForm = ({
  onLoginClick,
  onSwitchToManual,
}: {
  onLoginClick?: () => void;
  /** Lets the quota barrier send the user to the manual tab instead of a dead end */
  onSwitchToManual?: () => void;
}) => {
  const [image, setImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ReceiptScanResult | null>(null);
  // Why the last scan failed; drives the failure state of the scan modal
  const [errorType, setErrorType] = useState<AIScanErrorType | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [imageSource, setImageSource] = useState<"camera" | "gallery" | null>(
    null,
  );
  const [showImportAuthModal, setShowImportAuthModal] = useState(false);
  const [justImported, setJustImported] = useState<{ count: number } | null>(null);
  // A scan result waiting for "who paid?" before it is added to the bill
  const [pendingImport, setPendingImport] = useState<{ result: ReceiptScanResult; image: string | null } | null>(null);
  const scanStartTimeRef = useRef<number | null>(null);

  const { people, addExpense, setActivityName, addAdditionalExpense, pendingCapturedImage, clearPendingCapturedImage, addScannedReceiptImage, addScannedReceipt } =
    useSplitBillStore();
  const { isAuthenticated, user, getCurrentUser, isInitialized } =
    useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMounted, setIsMounted] = React.useState(false);
  const [guestRemainingScans, setGuestRemainingScans] = useState<number>(GUEST_LIMIT);

  React.useEffect(() => {
    if (isMounted && !isAuthenticated) {
      const quota = getGuestScanQuota();
      setGuestRemainingScans(quota.remaining);
    }
  }, [isMounted, isAuthenticated]);

  React.useEffect(() => {
    setIsMounted(true);

    // Pre-fill from footer camera capture (store takes priority over URL param).
    // IMPORTANT: only clear from the store if already authenticated, so the image
    // survives a login/register redirect and can be re-read on the return mount.
    const storedImage = useSplitBillStore.getState().pendingCapturedImage;
    if (storedImage) {
      setImage(storedImage);
      setImageSource("camera");
      if (isAuthenticated) {
        // Safe to clear — user is logged in and will see the scan UI immediately.
        clearPendingCapturedImage();
      }
      // If NOT authenticated we intentionally keep the value in the store so it
      // survives the login redirect and is picked up by the effect below.
      return;
    }

    // Fallback: pre-fill from URL search param
    const preloadedImage = searchParams.get("image");
    if (preloadedImage) {
      setImage(decodeURIComponent(preloadedImage));
      setImageSource("gallery");
    }
  }, [searchParams]);

  // When the user becomes authenticated (either on initial load or after returning
  // from a login/register redirect), check whether there is still a pending
  // captured image waiting in the store and pre-fill it now that we can show the
  // scan UI.  This also handles the case where auth resolves after the mount
  // effect above has already run.
  React.useEffect(() => {
    if (isAuthenticated) {
      const storedImage = useSplitBillStore.getState().pendingCapturedImage;
      if (storedImage) {
        setImage(storedImage);
        setImageSource("camera");
        clearPendingCapturedImage();
      }

      // Check if we have a pending scan result waiting in localStorage from guest session
      const pendingScan = localStorage.getItem("pending_ai_scan_result");
      if (pendingScan) {
        try {
          const parsed = JSON.parse(pendingScan);
          // Set scanResult and automatically run import
          setScanResult(parsed.result);
          if (parsed.image) {
            setImage(parsed.image);
          }
          localStorage.removeItem("pending_ai_scan_result");

          // Delayed import to ensure store and DOM are fully synchronized
          setTimeout(() => {
            requestImport(parsed.result, parsed.image);
          }, 100);
        } catch (e) {
          console.error("Failed to parse pending scan result:", e);
        }
      }
    }
  }, [isAuthenticated]);

  // Helper function to run import directly without relying on state update timing
  /**
   * Adds a scan result to the bill. `payer` fills "Dibayar oleh" on every item
   * and positive extra cost in one go (a receipt is usually paid by one person);
   * negative lines (discounts) are paid by the merchant. Empty payer = set later.
   */
  const importScanResult = (result: ReceiptScanResult, imgStr: string | null, payer: string) => {
    const scanId = newScanId();
    if (!result) return;
    // Guests can import without logging in now, so a key left by the sign-up
    // nudge must not re-import this same scan after a later login
    localStorage.removeItem("pending_ai_scan_result");
    const payerFor = (amount: number) => (amount < 0 ? "merchant" : payer);
    if (imgStr) {
      addScannedReceiptImage(imgStr);
    }
    setActivityName(result.merchant_name || getDefaultActivityName());
    if (result.items && Array.isArray(result.items)) {
      result.items.forEach((item: ReceiptItem) => {
        addExpense({
          item: item.name,
          amount: item.price,
          who: [],
          paidBy: payer,
          source: "scan",
          scanId,
        });
      });
    }
    const addtionalFields = [
      { key: "tax", label: "Tax" },
      { key: "service_charge", label: "Service Charge" },
      { key: "discount", label: "Discount" },
    ];
    let additionalCount = 0;
    addtionalFields.forEach(({ key, label }) => {
      const val = result[key];
      if (val !== null && val !== undefined && val !== 0) {
        additionalCount += 1;
        const amount = key === "discount" ? -Math.abs(val) : val;
        addAdditionalExpense({
          name: label,
          amount,
          // Tax, service, discounts are shared by everyone by default
          who: [...people],
          paidBy: payerFor(amount),
          splitType: "proportionally",
          source: "scan",
          scanId,
        });
      }
    });
    (result.additional_charges ?? []).forEach((charge) => {
      additionalCount += 1;
      addAdditionalExpense({
        name: charge.label,
        amount: charge.amount,
        who: [...people],
        paidBy: payerFor(charge.amount),
        splitType: "proportionally",
        source: "scan",
        scanId,
      });
    });

    if (result.total_amount) {
      addScannedReceipt({ scanId, total: result.total_amount });
    }

    setImage(null);
    setScanResult(null);
    setJustImported({ count: (result.items?.length || 0) + additionalCount });
    // No toast: the success card right here already says how many items came in
    setTimeout(() => {
      const element = document.getElementById("expense-list-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);

    trackSplitBill.aiImport(
      result.items?.length || 0,
      result.merchant_name || undefined,
      // Read the store, not the render closure: an import right after an
      // in-place login would otherwise still be reported as a guest
      useAuthStore.getState().isAuthenticated ? "login" : "guest",
    );
  };

  /**
   * Every import path goes through here: ask who paid first (one tap sets the
   * payer on all lines), unless there's nobody to pick yet.
   */
  const requestImport = (result: ReceiptScanResult | null, imgStr: string | null) => {
    if (!result) return;
    if (people.length === 0) {
      importScanResult(result, imgStr, "");
      return;
    }
    setPendingImport({ result, image: imgStr });
  };

  // Refresh user data on mount to ensure quota is up to date
  React.useEffect(() => {
    if (isAuthenticated) {
      getCurrentUser();
    }
  }, [isAuthenticated, getCurrentUser]);

  /**
   * Compress client-side before it ever hits the scan API — camera photos
   * can be several MB, and a smaller image means faster upload + fewer
   * vision tokens on every provider. Falls back to the raw file if
   * compression fails (e.g. unsupported format) so a scan is never blocked.
   */
  const prepareImage = useCallback(
    (file: File) =>
      compressImageFile(file).catch(
        (err) =>
          new Promise<string>((resolve) => {
            console.warn("Image compression failed, using original file:", err);
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          }),
      ),
    [],
  );

  const handleFileSelect = useCallback(
    (file: File, source: "camera" | "gallery") => {
      setImageSource(source);
      trackSplitBill.selectImage(source);
      prepareImage(file).then((dataUrl) => {
        setImage(dataUrl);
        setScanResult(null);
        setErrorType(null);
        setRetryCount(0);
      });
    },
    [prepareImage],
  );

  /**
   * `override`: scan a photo picked from the failure screen right away. State
   * from this render is stale for it, so its source is passed in and it
   * counts as a fresh first attempt (retry 0) in analytics.
   */
  const handleScan = async (override?: { image: string; source: "camera" | "gallery" }) => {
    const scanImage = override?.image ?? image;
    if (!scanImage) return;
    const source = override?.source ?? imageSource ?? undefined;
    const attempt = override ? 0 : retryCount;

    if (!isAuthenticated) {
      const quota = getGuestScanQuota();
      if (!quota.allowed) {
        toast.error("Scan gratis hari ini udah habis");
        // Close the failure modal first, or the sign-in sheet opens behind it
        setErrorType(null);
        if (onLoginClick) {
          onLoginClick();
        } else {
          const currentQuery = typeof window !== 'undefined' ? window.location.search : '';
          router.push(
            `/register?redirect=${encodeURIComponent(`/split-bill${currentQuery}`)}`,
          );
        }
        return;
      }
    }

    trackSplitBill.aiScan("start", attempt, source);
    setIsScanning(true);
    setErrorType(null);
    scanStartTimeRef.current = Date.now();

    try {
      const result = await scanReceipt(scanImage);
      const duration = Date.now() - (scanStartTimeRef.current || Date.now());
      setScanResult(result);

      // Show success toast
      toast.success("Struk berhasil dibaca", { duration: 2000 });

      trackSplitBill.aiScan(
        "success",
        attempt,
        source,
        duration,
        result.items?.length || 0,
      );
      setRetryCount(0);

      if (!isAuthenticated) {
        incrementGuestScanCount();
        const updatedQuota = getGuestScanQuota();
        setGuestRemainingScans(updatedQuota.remaining);
      } else {
        // Refresh user data to update remaining scan quota
        await getCurrentUser();
      }
    } catch (err: any) {
      console.error("Scan failed", err);
      const duration = Date.now() - (scanStartTimeRef.current || Date.now());
      const newRetryCount = attempt + 1;
      setRetryCount(newRetryCount);
      const errorType = classifyScanError(err);
      // The scan session modal shows the failure and its actions
      setErrorType(errorType);
      if (errorType === "quota_limit") {
        if (!isAuthenticated) {
          // The server is the source of truth: use up the local guest quota
          // too, so the page shows the sign-up barrier once the modal closes
          markGuestQuotaExhausted();
          setGuestRemainingScans(0);
        } else {
          // Pick up freeScanCount from the server so the VIP barrier shows if it applies
          getCurrentUser().catch(() => {});
        }
      }
      trackSplitBill.aiScan(
        "error",
        newRetryCount,
        source,
        duration,
        undefined,
        errorType,
      );
    } finally {
      setIsScanning(false);
      scanStartTimeRef.current = null;
    }
  };

  const failureKind: ScanFailureKind | null = !errorType
    ? null
    : errorType === "quota_limit"
      ? !isAuthenticated
        ? "quota_guest"
        : user?.subscriptionStatus === "active"
          ? "busy" // VIP has no quota to upgrade out of: this is a rate limit
          : "quota_user"
      : errorType === "network"
        ? "offline"
        : "unreadable";

  // Portaled full-screen modal: rendered in every branch below (including the
  // quota barriers) so a failure that flips the page to a barrier still shows
  const scanModal = (
    <ScanSessionModal
      isScanning={isScanning}
      failure={failureKind}
      image={image}
      onRetry={() => handleScan()}
      onReplacePhoto={(file) => {
        setImageSource("gallery");
        trackSplitBill.selectImage("gallery");
        prepareImage(file).then((dataUrl) => {
          setImage(dataUrl);
          setScanResult(null);
          setRetryCount(0);
          handleScan({ image: dataUrl, source: "gallery" });
        });
      }}
      onManual={
        onSwitchToManual && errorType
          ? () => {
              trackSplitBill.scanFallbackManual(errorType);
              setErrorType(null);
              onSwitchToManual();
            }
          : undefined
      }
      onSignUp={() => {
        trackSubscription.premiumFeatureClick("ai_scan_guest_quota_barrier");
        setErrorType(null);
        if (onLoginClick) {
          onLoginClick();
        } else {
          const currentQuery = typeof window !== "undefined" ? window.location.search : "";
          router.push(`/register?redirect=${encodeURIComponent(`/split-bill${currentQuery}`)}`);
        }
      }}
      onUpgrade={() => {
        trackSubscription.premiumFeatureClick("ai_scan_quota_barrier");
        setErrorType(null);
        router.push("/subscription");
      }}
      onClose={() => setErrorType(null)}
    />
  );

  // Shared formatter (CLAUDE.md: always formatToIDR) so totals match the rest of the wizard
  const formatCurrency = formatToIDR;

  // Everything below picks what the scan area shows. The scan modal is
  // rendered once, after it, at a fixed spot: inside the branches it would
  // remount when a failure flips the page to a quota barrier, and lose its state.
  const renderBody = () => {
    // Skeleton while auth/quota initialize (and before mount, to avoid a hydration
    // mismatch). Same component the page uses while this file's code loads.
    if (!isMounted || !isInitialized) {
      return <AIScanFormSkeleton />;
    }

    // Success card — replaces the upload area/CTAs/benefits banner right after an import
    if (justImported) {
      return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-start gap-3 rounded-sm bg-success/10 p-4">
            <CheckMiniIcon className="h-9 w-9" hue="green" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-foreground">
                {justImported.count} item masuk dari struk
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Tinggal atur siapa yang bayar dan siapa ikut patungan di tiap item.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setJustImported(null)}
            variant="outline"
            className="mt-3 h-12 w-full border-slate-200 font-semibold text-foreground"
          >
            <ScanAiMiniIcon className="mr-1.5 h-5 w-5" hue="violet" />
            Scan struk lain
          </Button>
        </div>
      );
    }

    // Guest Quota Exhausted Barrier - Prompt Login / Register
    if (!isAuthenticated && guestRemainingScans <= 0 && !scanResult) {
      return (
        <ScanQuotaBarrier
          title="Scan gratis hari ini udah habis"
          body="Daftar gratis buat lanjut scan sekarang, atau tunggu besok saat kuota tamu terisi lagi."
          onManualClick={onSwitchToManual}
          action={
            <Button
              onClick={() => {
                trackSubscription.premiumFeatureClick("ai_scan_guest_quota_barrier");
                if (onLoginClick) {
                  onLoginClick();
                } else {
                  const currentQuery = typeof window !== "undefined" ? window.location.search : "";
                  router.push(`/register?redirect=${encodeURIComponent(`/split-bill${currentQuery}`)}`);
                }
              }}
              className="h-12 w-full text-base font-bold"
            >
              {/* Google mark on a white disc; still opens the login/register sheet */}
              <span className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-white">
                <GoogleIcon className="h-4 w-4" />
              </span>
              Daftar Gratis & Lanjut Scan
            </Button>
          }
        />
      );
    }

    // Quota Exhausted Barrier - Only if strictly 0
    const freeScanCount = user?.freeScanCount;
    if (
      isAuthenticated &&
      freeScanCount !== undefined &&
      freeScanCount <= 0 &&
      user?.subscriptionStatus !== "active" &&
      !scanResult
    ) {
      return (
        <ScanQuotaBarrier
          title="Kuota scan gratis kamu udah habis"
          body={
            <>
              Upgrade ke <span className="font-bold text-foreground">VIP</span> buat scan tanpa batas dan fitur
              eksklusif lainnya.
            </>
          }
          onManualClick={onSwitchToManual}
          action={
            <Button
              onClick={() => {
                trackSubscription.premiumFeatureClick("ai_scan_quota_barrier");
                router.push("/subscription");
              }}
              className="h-12 w-full text-base font-bold"
            >
              Upgrade ke VIP
            </Button>
          }
        />
      );
    }

    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        {!image ? (
          <ReceiptImagePicker
            image={null}
            onFileSelect={handleFileSelect}
            onRemove={() => { }}
            subtitle="AI langsung baca item, harga, dan pajaknya."
          />
        ) : (
          <div className="space-y-4">
            <ReceiptImagePicker
              image={image}
              onFileSelect={handleFileSelect}
              onRemove={() => {
                trackSplitBill.removeImage();
                setImage(null);
                setScanResult(null);
                setErrorType(null);
              }}
              compact={!!scanResult}
              footerNote={
                !scanResult ? (
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-semibold text-foreground/80">Cek dulu:</span>
                    {["Terang", "Lurus", "Gak kepotong"].map((tip) => (
                      <span key={tip} className="flex items-center gap-1 font-medium text-muted-foreground">
                        <Check className="w-3.5 h-3.5 text-success" />
                        {tip}
                      </span>
                    ))}
                  </div>
                ) : undefined
              }
            />

            {!scanResult ? (
              <div className="space-y-3">
                {/* Failures are shown in the scan session modal, not here */}
                <Button
                  onClick={() => handleScan()}
                  disabled={isScanning}
                  className="w-full h-12 text-base font-bold"
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Lagi baca struk...
                    </>
                  ) : (
                    <>
                      <ScanAiMiniIcon className="w-6 h-6 mr-2" hue="violet" />
                      Mulai Scan AI
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-start gap-2.5 px-1">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-success mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-base font-bold text-foreground">Hasil scan</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Cek dulu, cocokkan dengan struk. Semua bisa diedit setelah dipakai.
                    </p>
                  </div>
                </div>

                <div className="rounded-sm border border-slate-200 bg-white">
                  {/* Merchant */}
                  {!!scanResult.merchant_name && (
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="text-xs font-semibold text-muted-foreground">Merchant</p>
                      <p className="text-base font-bold text-foreground">{scanResult.merchant_name}</p>
                    </div>
                  )}

                  {/* Items */}
                  <div className="px-4 py-3 space-y-2.5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      {scanResult.items?.length || 0} item terbaca
                    </p>
                    <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                      {scanResult.items?.map((item: ReceiptItem, idx: number) => (
                        <div key={idx} className="flex items-center justify-between gap-3 text-sm">
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-bold text-primary tabular-nums">
                              {item.quantity}x
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-foreground">{item.name}</span>
                              {item.quantity > 1 && (
                                <span className="block text-xs text-muted-foreground tabular-nums">
                                  {item.quantity} × {formatCurrency(Math.round(item.price / item.quantity))}
                                </span>
                              )}
                            </span>
                          </div>
                          <span className="shrink-0 font-semibold text-foreground tabular-nums">
                            {formatCurrency(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extra costs */}
                  {/* Explicit booleans: `a || b || arr.length && …` renders a stray "0" when everything is empty */}
                  {((scanResult.tax ?? 0) > 0 ||
                    (scanResult.service_charge ?? 0) > 0 ||
                    Math.abs(scanResult.discount ?? 0) > 0 ||
                    (scanResult.additional_charges?.length ?? 0) > 0) && (
                    <div className="border-t border-dashed border-slate-200 px-4 py-3 space-y-2 text-sm">
                      {(scanResult.tax ?? 0) > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Pajak (PPN)</span>
                          <span className="font-semibold text-foreground tabular-nums">{formatCurrency(scanResult.tax ?? 0)}</span>
                        </div>
                      )}
                      {(scanResult.service_charge ?? 0) > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Service charge</span>
                          <span className="font-semibold text-foreground tabular-nums">{formatCurrency(scanResult.service_charge ?? 0)}</span>
                        </div>
                      )}
                      {Math.abs(scanResult.discount ?? 0) > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-success">Diskon</span>
                          <span className="font-semibold text-success tabular-nums">
                            -{formatCurrency(Math.abs(scanResult.discount ?? 0))}
                          </span>
                        </div>
                      )}
                      {scanResult.additional_charges?.map((charge, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <span className="text-muted-foreground">{charge.label}</span>
                          <span className="font-semibold text-foreground tabular-nums">{formatCurrency(charge.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Total, to compare with the printed receipt */}
                  {scanResult.total_amount ? (
                    <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
                      <span className="text-sm font-bold text-foreground">Total di struk</span>
                      <span className="text-base font-black text-primary tabular-nums">
                        {formatCurrency(scanResult.total_amount)}
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Everyone, guests included, can use the scan right away. The hard
                    sign-up gate here lost most guests (GA4: 290 hit it, 161 imported). */}
                <Button onClick={() => requestImport(scanResult, image)} className="w-full h-12 text-base font-bold">
                  <Check className="w-4 h-4 mr-1.5" />
                  Pakai {scanResult.items?.length || 0} item ini
                </Button>

                {/* Guests: optional sign-up nudge. Signing up still auto-imports via
                    pending_ai_scan_result; saving in step 3 stays login-only. */}
                {!isAuthenticated && (
                  // One short line that fits a 360px phone; the auth modal itself
                  // carries the "gratis, tanpa kartu kredit" detail
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs font-medium text-muted-foreground">
                    Mau tersimpan di riwayat?
                    <button
                      type="button"
                      onClick={() => {
                        // Save scanResult and image to localStorage so it survives the login redirect
                        if (scanResult) {
                          localStorage.setItem("pending_ai_scan_result", JSON.stringify({
                            result: scanResult,
                            image: image
                          }));
                        }
                        trackSubscription.premiumFeatureClick("ai_scan_import_nudge");
                        setShowImportAuthModal(true);
                      }}
                      className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap py-1 font-bold text-primary hover:underline"
                    >
                      Daftar gratis
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </p>
                )}
              </div>
            )}
          </div>
        )}


        {/* Who paid this receipt? One tap sets the payer on every imported line */}
        <BottomSheet
          isOpen={!!pendingImport}
          onClose={() => setPendingImport(null)}
          title="Siapa yang bayar bill ini?"
          showBackButton={false}
          footer={
            <Button
              variant="ghost"
              onClick={() => {
                if (!pendingImport) return;
                importScanResult(pendingImport.result, pendingImport.image, "");
                setPendingImport(null);
              }}
              className="h-11 w-full text-sm font-semibold text-muted-foreground"
            >
              Atur nanti
            </Button>
          }
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Semua item dan biaya tambahan dari struk ini dicatat dibayar orang yang kamu pilih. Masih bisa diubah per item.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-5 pb-2">
            {people.map((name) => (
              <PersonSelector
                key={name}
                name={name}
                isSelected={false}
                onClick={(n) => {
                  if (!pendingImport) return;
                  haptic("medium");
                  importScanResult(pendingImport.result, pendingImport.image, n);
                  setPendingImport(null);
                }}
                size="md"
              />
            ))}
          </div>
        </BottomSheet>

        {/* Auth modal triggered when guest tries to import scan result */}
        <AuthModal
          isOpen={showImportAuthModal}
          onClose={() => setShowImportAuthModal(false)}
          onSuccess={() => {
            setShowImportAuthModal(false);
            // The isAuthenticated effect also imports from this key; drop it so
            // the scan is imported once
            localStorage.removeItem("pending_ai_scan_result");
            // After login, continue the import (asks who paid first)
            requestImport(scanResult, image);
          }}
          redirectPath={typeof window !== "undefined" ? window.location.pathname + window.location.search : "/split-bill?step=2"}
          title="Hampir Selesai! 🎉"
          description="Daftar gratis atau login, hasil scan langsung dipakai dan split bill kamu tersimpan di riwayat."
          iconSrc="/img/feature-splitbill-scan.png"
        />
      </div>
    );
  };

  return (
    <>
      {renderBody()}
      {scanModal}
    </>
  );
};
