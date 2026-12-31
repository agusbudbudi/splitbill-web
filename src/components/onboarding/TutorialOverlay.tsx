"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export interface TutorialStep {
  id: string;
  targetId: string;
  title: string;
  content: string;
  position: "top" | "bottom" | "center";
  /** Custom icon shown beside the title (e.g. a SplitBill mini icon) */
  icon?: React.ComponentType<{ className?: string }>;
}

interface TutorialOverlayProps {
  steps: TutorialStep[];
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  onStepChange?: (index: number) => void;
}

export const TutorialOverlay = ({
  steps,
  isOpen,
  onClose,
  onComplete,
  onStepChange,
}: TutorialOverlayProps) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const currentStep = steps[currentStepIndex];

  const recalculateSpotlight = useCallback(() => {
    if (!isOpen || !currentStep) return;
    const element = document.getElementById(currentStep.targetId);
    if (!element) return;
    const rect = element.getBoundingClientRect();
    setSpotlightRect({
      top: rect.top - 8,
      left: rect.left - 8,
      width: rect.width + 16,
      height: rect.height + 16,
    });
  }, [isOpen, currentStep]);

  const scrollToTarget = useCallback(() => {
    if (!isOpen || !currentStep) return;

    const findAndScroll = (retryCount = 0) => {
      const element = document.getElementById(currentStep.targetId);
      if (element) {
        const rect = element.getBoundingClientRect();
        setSpotlightRect({
          top: rect.top - 8,
          left: rect.left - 8,
          width: rect.width + 16,
          height: rect.height + 16,
        });

        element.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (retryCount < 5) {
        // Retry if element not found yet (e.g., during page transition)
        setTimeout(() => findAndScroll(retryCount + 1), 100);
      } else {
        // If element still not found, show in center
        setSpotlightRect(null);
      }
    };

    findAndScroll();
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (isOpen) {
      scrollToTarget();
      window.addEventListener("resize", recalculateSpotlight);
      window.addEventListener("scroll", recalculateSpotlight);
    }
    return () => {
      window.removeEventListener("resize", recalculateSpotlight);
      window.removeEventListener("scroll", recalculateSpotlight);
    };
  }, [isOpen, scrollToTarget, recalculateSpotlight]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onStepChange?.(nextIndex);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      onStepChange?.(prevIndex);
    }
  };

  // Opened on demand (header "?" button), so it must show even for users who
  // already saw it once; the parent owns isOpen.
  if (!isOpen) return null;

  const CARD_WIDTH = 320;
  const isLast = currentStepIndex === steps.length - 1;
  const StepIcon = currentStep?.icon;
  const cardLeft = spotlightRect
    ? Math.max(16, Math.min(spotlightRect.left, window.innerWidth - CARD_WIDTH - 16))
    : 0;
  // Caret points at the middle of the highlighted element
  const caretLeft = spotlightRect
    ? Math.max(20, Math.min(spotlightRect.left + spotlightRect.width / 2 - cardLeft, CARD_WIDTH - 20))
    : 0;

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
      {/* Dim with a spotlight hole around the target */}
      <div
        className={cn(
          "absolute inset-0 pointer-events-auto transition-colors duration-500",
          !spotlightRect ? "bg-black/60" : "bg-transparent",
        )}
        onClick={onClose}
      >
        {spotlightRect && (
          <div
            // Square on mobile, matching the full-bleed sections it highlights
            className="absolute rounded-none sm:rounded-sm bg-transparent shadow-[0_0_0_9999px_rgba(15,23,42,0.62)] ring-2 ring-white/80 transition-all duration-500 ease-in-out"
            style={{
              top: spotlightRect.top,
              left: spotlightRect.left,
              width: spotlightRect.width,
              height: spotlightRect.height,
            }}
          />
        )}
      </div>

      <div className="relative flex h-full w-full flex-col items-center justify-center p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep?.id}
            initial={{ opacity: 0, y: currentStep?.position === "top" ? -8 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "pointer-events-auto flex w-full flex-col rounded-sm bg-white p-4",
              spotlightRect ? "absolute" : "static",
            )}
            style={{
              maxWidth: CARD_WIDTH,
              ...(spotlightRect
                ? {
                    top: currentStep.position === "bottom" ? spotlightRect.top + spotlightRect.height + 14 : undefined,
                    bottom: currentStep.position === "top" ? window.innerHeight - spotlightRect.top + 14 : undefined,
                    left: cardLeft,
                  }
                : {}),
            }}
          >
            {/* Caret toward the target */}
            {spotlightRect && currentStep.position !== "center" && (
              <span
                aria-hidden
                className={cn(
                  "absolute h-3 w-3 rotate-45 bg-white",
                  currentStep.position === "bottom" ? "-top-1.5" : "-bottom-1.5",
                )}
                style={{ left: caretLeft - 6 }}
              />
            )}

            <div className="flex items-start gap-3 pr-8">
              {StepIcon && <StepIcon className="h-9 w-9" />}
              <div className="min-w-0">
                <h3 id="tutorial-title" className="text-base font-bold leading-snug text-foreground">
                  {currentStep?.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{currentStep?.content}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {steps.length > 1 && (
                <span className="mr-auto text-xs font-semibold text-muted-foreground tabular-nums">
                  {currentStepIndex + 1}/{steps.length}
                </span>
              )}
              {currentStepIndex > 0 && (
                <Button variant="outline" onClick={handleBack} className="h-10 border-slate-200 px-3 text-sm font-semibold">
                  <ChevronLeft className="mr-1 h-4 w-4" /> Balik
                </Button>
              )}
              <Button
                onClick={handleNext}
                className={cn("h-10 px-4 text-sm font-bold", steps.length === 1 && "w-full")}
              >
                {isLast ? (
                  "Oke, ngerti"
                ) : (
                  <>
                    Lanjut <ChevronRight className="ml-1 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panduan"
              className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
