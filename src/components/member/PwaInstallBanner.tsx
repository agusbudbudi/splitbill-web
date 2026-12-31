"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InfoModal } from "@/components/ui/InfoModal";
import { usePWA } from "@/hooks/usePWA";
import { useAuthStore } from "@/lib/stores/authStore";
import { useUIStore } from "@/lib/stores/uiStore";
import { cn } from "@/lib/utils";

const DISMISSED_KEY = "pwa_dismissed";

const IOS_STEPS = `1. Tekan tombol Bagikan di browser kamu.
2. Pilih "Tambah ke Layar Utama" atau "Add to Home Screen".
3. Tekan "Tambah" atau "Add".`;

interface PwaInstallBannerProps {
  containerClassName?: string;
}

/** Row under the member header that offers to install the app, until dismissed for this session. */
export function PwaInstallBanner({ containerClassName }: PwaInstallBannerProps) {
  const { isAuthenticated } = useAuthStore();
  const { isInstallable, isStandalone, isIOS, installPWA } = usePWA();
  const reduceMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem(DISMISSED_KEY) === "true";
    const shouldShow = isAuthenticated && !isStandalone && (isInstallable || isIOS) && !isDismissed;
    setIsVisible(shouldShow);
    useUIStore.getState().setIsPWABannerVisible(shouldShow);
  }, [isInstallable, isStandalone, isIOS, isAuthenticated]);

  const hide = () => {
    setIsVisible(false);
    useUIStore.getState().setIsPWABannerVisible(false);
  };

  const handleInstall = async () => {
    // iOS has no install prompt, only the browser's own share menu
    if (isIOS) {
      setIsGuideOpen(true);
      return;
    }
    if ((await installPWA()) === "accepted") hide();
  };

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISSED_KEY, "true");
    hide();
  };

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
            className="w-full overflow-hidden border-b border-slate-200/80 bg-white"
          >
            <div className={cn("mx-auto flex w-full items-center gap-3 py-2", containerClassName)}>
              {/* Same look as the installed icon on the home screen */}
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-slate-200/80 bg-white">
                <Image src="/img/icon-192.png" alt="" width={24} height={24} className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">Pasang SplitBill</p>
                <p className="truncate text-xs text-muted-foreground">Buka lebih cepat dari layar utama</p>
              </div>
              <Button
                variant="secondary"
                onClick={handleInstall}
                className="relative h-8 shrink-0 rounded-full px-3 text-xs after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']"
              >
                {isIOS ? "Lihat cara" : "Pasang"}
              </Button>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Tutup ajakan pasang SplitBill"
                className="-mr-3 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <InfoModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        title="Pasang di iPhone atau iPad"
        description={IOS_STEPS}
      />
    </>
  );
}
