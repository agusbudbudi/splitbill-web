"use client";

import React from "react";
import { X } from "lucide-react";
import { ScanAiMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface AIScanPromoBannerProps {
  onDismiss: () => void;
  className?: string;
  onLoginClick?: () => void;
}

export const AIScanPromoBanner = ({
  onDismiss,
  className,
  onLoginClick,
}: AIScanPromoBannerProps) => {
  const router = useRouter();

  const handleCTA = () => {
    if (onLoginClick) {
      onLoginClick();
    } else {
      const redirectUrl = encodeURIComponent("/split-bill?step=2");
      router.push(`/register?redirect=${redirectUrl}`);
    }
  };

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-sm bg-primary/5 py-2.5 pl-3 pr-2 animate-in fade-in slide-in-from-top-1 duration-300",
        className,
      )}
    >
      <ScanAiMiniIcon className="h-8 w-8" hue="violet" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-snug text-foreground">Lebih cepat pakai Scan AI</p>
        <p className="text-xs leading-snug text-muted-foreground">Foto struk, item langsung terisi. Login gratis.</p>
      </div>
      <button
        type="button"
        onClick={handleCTA}
        className="h-8 shrink-0 rounded-full bg-primary px-3 text-xs font-bold text-white cursor-pointer active:scale-95 transition-transform"
      >
        Login
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup banner"
        className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/10 cursor-pointer after:absolute after:-inset-1 after:content-['']"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
