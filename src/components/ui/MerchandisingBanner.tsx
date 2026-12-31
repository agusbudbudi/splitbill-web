"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface MerchandisingBannerProps {
  imageSrc: string;
  altText?: string;
  storageKey?: string;
  className?: string;
}

export const MerchandisingBanner = ({
  imageSrc,
  altText = "Special Offer",
  storageKey = "merchandisingBannerSeen",
  className,
}: MerchandisingBannerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const hasSeen = localStorage.getItem(storageKey) === "true";
    if (!hasSeen) {
      // Small delay to ensure smooth appearance after page load
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [storageKey]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem(storageKey, "true");
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={altText}
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999] p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className={cn(
          "relative max-w-[400px] w-full",
          className,
        )}
      >
        {/* Floating Close Button */}
        <button
          onClick={handleClose}
          className="absolute -top-3 -right-3 w-10 h-10 bg-white text-foreground rounded-full flex items-center justify-center hover:bg-slate-50 transition-all active:scale-95 z-50 cursor-pointer after:absolute after:-inset-1 after:content-['']"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Content */}
        <div className="relative overflow-hidden rounded-md">
          <Image
            src={imageSrc}
            alt={altText}
            width={400}
            height={400}
            className="w-full h-auto object-contain"
            priority
            sizes="(max-width: 400px) 100vw, 400px"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
};
