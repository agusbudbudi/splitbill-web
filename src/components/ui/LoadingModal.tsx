"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { CheckMiniIcon, ScanAiMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { ScanReceiptSpot } from "@/components/illustrations/spot/ScanReceiptSpot";
import { HUES } from "@/components/illustrations/spot/tokens";

// What the scan is doing, shown as a checklist. Driven by the (simulated)
// progress value: each step completes once progress passes its threshold.
const SCAN_STEPS = [
  { label: "Membaca item & harga", doneAt: 40 },
  { label: "Cek pajak, service, & diskon", doneAt: 75 },
  { label: "Merapikan hasil", doneAt: 100 },
];

interface LoadingModalProps {
  isOpen: boolean;
  /** Uploaded receipt image (data URL) shown inside the scan frame. Falls
   * back to the static illustration when not provided. */
  image?: string | null;
}

export function LoadingModal({ isOpen, image }: LoadingModalProps) {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(10);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      setProgress(10);
      // Simulated progress bar: climbs toward 90% while the real request is
      // in flight. It never claims completion on its own — only the actual
      // scan resolving (isOpen -> false below) pushes it to 100%. This is
      // purely a perceived-speed cue (same trick splitbillin.com uses); it
      // doesn't reflect real backend progress since there's no streaming API.
      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? Math.min(90, prev + Math.random() * 8) : prev));
      }, 400);

      return () => {
        clearInterval(progressInterval);
      };
    }

    if (visible) {
      // Scan just finished — snap to 100% briefly instead of yanking the
      // modal away mid-climb, then hide.
      setProgress(100);
      const hideTimeout = setTimeout(() => setVisible(false), 400);
      return () => clearTimeout(hideTimeout);
    }
  }, [isOpen]);

  if (!visible || !mounted) return null;

  const currentStep = SCAN_STEPS.findIndex((step) => progress < step.doneAt);

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-busy={progress < 100}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden bg-white px-6 pt-[max(24px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] text-foreground animate-in fade-in duration-300"
    >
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
          <h2 className="text-lg font-bold">AI lagi baca struk kamu</h2>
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
    </div>,
    document.body,
  );
}

