"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { CheckMiniIcon, ScanAiMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { ScanReceiptSpot } from "@/components/illustrations/spot/ScanReceiptSpot";
import { ScanUnreadableSpot } from "@/components/illustrations/spot/ScanUnreadableSpot";
import { ScanOfflineSpot } from "@/components/illustrations/spot/ScanOfflineSpot";
import { ScanLockedSpot } from "@/components/illustrations/spot/ScanLockedSpot";
import { HUES } from "@/components/illustrations/spot/tokens";

// What the scan is doing, shown as a checklist. Driven by the (simulated)
// progress value: each step completes once progress passes its threshold.
const SCAN_STEPS = [
  { label: "Membaca item & harga", doneAt: 40 },
  { label: "Cek pajak, service, & diskon", doneAt: 75 },
  { label: "Merapikan hasil", doneAt: 100 },
];

/** Why a scan failed, as far as the user needs to know */
/** `busy`: a 429 for a VIP user (rate limit, not a quota they can upgrade out of) */
export type ScanFailureKind = "unreadable" | "offline" | "busy" | "quota_guest" | "quota_user";

const FAILURE_COPY: Record<ScanFailureKind, { title: string; body: string }> = {
  unreadable: {
    title: "Struknya belum kebaca",
    body: "Coba foto ulang: yang terang, lurus, dan gak kepotong. Atau ketik manual aja.",
  },
  offline: {
    title: "Koneksi kamu lagi putus",
    body: "Cek internet kamu, lalu coba lagi. Fotonya masih kesimpan kok.",
  },
  busy: {
    title: "AI-nya lagi ramai nih",
    body: "Tunggu sebentar lalu coba lagi, atau ketik manual aja.",
  },
  quota_guest: {
    title: "Scan gratis hari ini udah habis",
    body: "Daftar gratis buat lanjut scan sekarang, atau ketik manual dulu.",
  },
  quota_user: {
    title: "Kuota scan kamu udah habis",
    body: "Upgrade ke VIP buat scan tanpa batas, atau ketik manual dulu.",
  },
};

const FAILURE_SPOT: Record<ScanFailureKind, React.ComponentType<{ className?: string }>> = {
  unreadable: ScanUnreadableSpot,
  offline: ScanOfflineSpot,
  quota_guest: ScanLockedSpot,
  quota_user: ScanLockedSpot,
  busy: ScanOfflineSpot,
};

interface ScanSessionModalProps {
  /** A scan request is in flight */
  isScanning: boolean;
  /** Set when the last scan failed; shows the failure state instead of closing */
  failure: ScanFailureKind | null;
  /** Uploaded receipt image (data URL) shown inside the scan frame */
  image?: string | null;
  onRetry: () => void;
  onReplacePhoto: (file: File) => void;
  /** Switch to manual input. Omitted = the link is hidden */
  onManual?: () => void;
  onSignUp: () => void;
  onUpgrade: () => void;
  /** Close the failure state (X, back button) and go back to the page */
  onClose: () => void;
}

/**
 * One full-screen "scan session": the scanning animation, and when the scan
 * fails, the failure state with actions in the same place, so the user never
 * has to hunt for an error on the page behind it. Success closes it.
 */
export function ScanSessionModal({
  isScanning,
  failure,
  image,
  onRetry,
  onReplacePhoto,
  onManual,
  onSignUp,
  onUpgrade,
  onClose,
}: ScanSessionModalProps) {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(10);
  const [visible, setVisible] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Last failure shown. Kept for the one frame between the parent clearing
  // `failure` and the effect hiding the modal, so a dismiss never flashes the
  // scanning screen; cleared when a new scan starts (so success still snaps).
  const [lastFailure, setLastFailure] = useState<ScanFailureKind | null>(null);
  const shownFailure = isScanning ? null : failure ?? lastFailure;
  const showFailure = !!shownFailure;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isScanning) {
      setVisible(true);
      setLastFailure(null);
      setProgress(10);
      // Simulated progress bar: climbs toward 90% while the real request is
      // in flight. It never claims completion on its own — only the actual
      // scan resolving (isScanning -> false below) pushes it to 100%. This is
      // purely a perceived-speed cue; it doesn't reflect real backend progress
      // since there's no streaming API.
      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? Math.min(90, prev + Math.random() * 8) : prev));
      }, 400);

      return () => {
        clearInterval(progressInterval);
      };
    }

    if (failure) {
      // Failed: stay open and switch to the failure state
      setLastFailure(failure);
      setVisible(true);
      return;
    }

    if (lastFailure) {
      // The failure was dismissed: close right away. The success path below
      // would show the scanning screen at 100% with every step ticked.
      setVisible(false);
      return;
    }

    if (visible) {
      // Scan succeeded: snap to 100% briefly instead of yanking the modal
      // away mid-climb, then hide.
      setProgress(100);
      const hideTimeout = setTimeout(() => setVisible(false), 400);
      return () => clearTimeout(hideTimeout);
    }
  }, [isScanning, failure]); // eslint-disable-line react-hooks/exhaustive-deps

  // No history entry for the failure state on purpose: pushing one and
  // calling history.back() on close re-ran every searchParams effect on the
  // page and could cancel router.push to /subscription. The phone back button
  // therefore behaves as it does without the modal.

  if (!visible || !mounted) return null;

  return createPortal(
    <div
      role={showFailure ? "alertdialog" : "status"}
      aria-modal={showFailure || undefined}
      aria-live="polite"
      aria-busy={!showFailure && progress < 100}
      aria-labelledby="scan-session-title"
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden bg-white px-6 pt-[max(24px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] text-foreground animate-in fade-in duration-300"
    >
      {shownFailure ? (
        <FailureState
          kind={shownFailure}
          fileInputRef={fileInputRef}
          onRetry={onRetry}
          onReplacePhoto={onReplacePhoto}
          onManual={onManual}
          onSignUp={onSignUp}
          onUpgrade={onUpgrade}
          onClose={onClose}
        />
      ) : (
        <ScanningState image={image} progress={progress} />
      )}
    </div>,
    document.body,
  );
}

function ScanningState({ image, progress }: { image?: string | null; progress: number }) {
  const currentStep = SCAN_STEPS.findIndex((step) => progress < step.doneAt);

  return (
    <>
      <style>{`
        @keyframes scan-line-sweep {
          0%, 100% { top: 4%; }
          50% { top: 94%; }
        }
        .animate-scan-line { animation: scan-line-sweep 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .animate-scan-line { animation: none; top: 50%; }
        }
      `}</style>

      <div className="flex w-full max-w-sm flex-col items-center text-center">
        {/* Scan frame: the receipt shown whole, violet corners, amber scan line */}
        {/* Square, cropped from the top: long receipts stay readable instead of shrinking to a sliver */}
        <div className="relative h-60 w-60 overflow-hidden rounded-xl bg-slate-100">
          {image ? (
            <img src={image} alt="Struk yang lagi di-scan" className="h-full w-full object-cover object-top" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ScanReceiptSpot className="h-36 w-36" />
            </div>
          )}

          {/* Sweeping line with a soft trail behind it */}
          <div className="pointer-events-none absolute inset-x-3 h-1 animate-scan-line">
            <div
              className="absolute inset-x-0 bottom-full h-10"
              style={{ background: `linear-gradient(to bottom, transparent, ${HUES.amber.from}55)` }}
            />
            <div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${HUES.amber.from}, ${HUES.amber.to}, ${HUES.amber.from})`,
                boxShadow: `0 0 12px 2px ${HUES.amber.from}`,
              }}
            />
          </div>

          {/* Scanner corners */}
          <div className="pointer-events-none absolute inset-2.5">
            {[
              "top-0 left-0 border-t-4 border-l-4 rounded-tl-lg",
              "top-0 right-0 border-t-4 border-r-4 rounded-tr-lg",
              "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-lg",
              "bottom-0 right-0 border-b-4 border-r-4 rounded-br-lg",
            ].map((corner) => (
              <span
                key={corner}
                className={`absolute h-7 w-7 ${corner}`}
                style={{ borderColor: HUES.violet.to }}
              />
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2">
          <ScanAiMiniIcon className="h-6 w-6" hue="violet" />
          <h2 id="scan-session-title" className="text-lg font-bold">AI lagi baca struk kamu</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Biasanya cuma beberapa detik.</p>

        {/* Progress (simulated, snaps to 100% when the scan really finishes) */}
        <div className="mt-5 flex w-full items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="w-9 text-right text-xs font-semibold text-muted-foreground tabular-nums">
            {Math.round(progress)}%
          </span>
        </div>

        {/* What it's doing */}
        <ul className="mt-5 w-full space-y-3 text-left">
          {SCAN_STEPS.map((step, index) => {
            const done = currentStep === -1 || index < currentStep;
            const active = index === currentStep;
            return (
              <li key={step.label} className="flex items-center gap-3 text-sm">
                {done ? (
                  <CheckMiniIcon className="h-5 w-5" hue="green" />
                ) : active ? (
                  <Loader2 className="h-5 w-5 shrink-0 animate-spin text-primary" />
                ) : (
                  <span className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-200" />
                )}
                <span
                  className={
                    done ? "text-foreground" : active ? "font-semibold text-foreground" : "text-muted-foreground"
                  }
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

function FailureState({
  kind,
  fileInputRef,
  onRetry,
  onReplacePhoto,
  onManual,
  onSignUp,
  onUpgrade,
  onClose,
}: {
  kind: ScanFailureKind;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onRetry: () => void;
  onReplacePhoto: (file: File) => void;
  onManual?: () => void;
  onSignUp: () => void;
  onUpgrade: () => void;
  onClose: () => void;
}) {
  const Spot = FAILURE_SPOT[kind];
  const copy = FAILURE_COPY[kind];
  const big = "h-12 w-full text-base font-bold";

  return (
    <div className="flex w-full max-w-sm flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300">
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-slate-100"
      >
        <X className="h-5 w-5" />
      </button>

      <Spot className="h-32 w-32" />
      <h2 id="scan-session-title" className="mt-5 text-lg font-bold">
        {copy.title}
      </h2>
      <p className="mt-1.5 max-w-[300px] text-sm text-muted-foreground">{copy.body}</p>

      <div className="mt-7 flex w-full flex-col gap-3">
        {kind === "unreadable" && (
          <>
            {/* Most unreadable scans are a blurry or cut-off photo: retake first */}
            <Button onClick={() => fileInputRef.current?.click()} className={big}>
              <Camera className="mr-2 h-5 w-5" />
              Ganti foto
            </Button>
            <Button variant="outline" onClick={onRetry} className={big}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Coba lagi
            </Button>
          </>
        )}

        {(kind === "offline" || kind === "busy") && (
          <Button onClick={onRetry} className={big}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Coba lagi
          </Button>
        )}

        {kind === "quota_guest" && (
          <Button onClick={onSignUp} className={big}>
            {/* Google mark on a white disc; still opens the login/register sheet */}
            <span className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-white">
              <GoogleIcon className="h-4 w-4" />
            </span>
            Daftar Gratis & Lanjut Scan
          </Button>
        )}

        {kind === "quota_user" && (
          <Button onClick={onUpgrade} className={big}>
            Upgrade ke VIP
          </Button>
        )}

        {onManual && (
          <button
            type="button"
            onClick={onManual}
            className="mt-1 cursor-pointer py-1 text-sm font-bold text-primary hover:underline"
          >
            Isi manual aja
          </button>
        )}
      </div>

      {/* Gallery/camera picker for "Ganti foto"; phones offer the camera here too */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onReplacePhoto(file);
        }}
      />
    </div>
  );
}
