"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ReceiptViewerImage {
  src: string;
  alt?: string;
}

interface ReceiptImageViewerProps {
  images: ReceiptViewerImage[];
  /** Index to open at; null = closed. */
  openIndex: number | null;
  onClose: () => void;
  /** Top bar title */
  title?: string;
  /** Shown when an image fails to load (e.g. an expired upload) */
  brokenHint?: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const clampScale = (value: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));

/**
 * Receipt photo viewer shared by the split bill wizard ("Lihat struk" FAB) and
 * the saved bill's "Struk diunggah" list. Full screen on mobile (native-viewer
 * feel), a centered dark panel from `sm` up. Pinch or double-tap to zoom, drag
 * to pan when zoomed, swipe or arrow keys to switch photos, Esc to close.
 */
export const ReceiptImageViewer = ({
  images,
  openIndex,
  onClose,
  title = "Struk belanja",
  brokenHint = "Struk cuma tersimpan 7 hari sejak diunggah.",
}: ReceiptImageViewerProps) => {
  const isOpen = openIndex !== null;
  const count = images.length;
  const [currentIndex, setCurrentIndex] = useState(openIndex ?? 0);
  const [mounted, setMounted] = useState(false);
  const [broken, setBroken] = useState<Set<string>>(new Set());

  // Zoom and pan
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const pinchStart = useRef<{ distance: number; scale: number } | null>(null);
  const swipeStartX = useRef<number | null>(null);
  const lastTap = useRef(0);

  useEffect(() => setMounted(true), []);

  // Each open starts at the requested photo, unzoomed
  const [prevOpenIndex, setPrevOpenIndex] = useState(openIndex);
  if (openIndex !== prevOpenIndex) {
    setPrevOpenIndex(openIndex);
    if (openIndex !== null) {
      setCurrentIndex(openIndex);
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const goTo = (index: number) => {
    resetZoom();
    setCurrentIndex((index + count) % count);
  };

  // Escape closes, arrows switch photos, and the page behind doesn't scroll
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && count > 1) goTo(currentIndex - 1);
      if (e.key === "ArrowRight" && count > 1) goTo(currentIndex + 1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // goTo only depends on currentIndex/count, both listed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentIndex, count, onClose]);

  if (!isOpen || !mounted || count === 0) return null;

  const activeImage = images[Math.min(currentIndex, count - 1)];
  const isBroken = broken.has(activeImage.src);

  const setZoom = (next: number) => {
    const clamped = clampScale(next);
    setScale(clamped);
    if (clamped === 1) setPosition({ x: 0, y: 0 });
  };

  const toggleZoom = () => setZoom(scale > 1 ? 1 : DOUBLE_TAP_SCALE);

  // Mouse: drag to pan when zoomed
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale === 1) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };
  const stopDragging = () => setIsDragging(false);

  // Touch: pinch to zoom, drag to pan when zoomed, swipe to switch, double-tap to zoom
  const distanceOf = (touches: React.TouchList) =>
    Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStart.current = { distance: distanceOf(e.touches), scale };
      swipeStartX.current = null;
      setIsDragging(false);
      return;
    }
    const touch = e.touches[0];
    if (scale > 1) {
      setIsDragging(true);
      dragStart.current = { x: touch.clientX - position.x, y: touch.clientY - position.y };
    } else {
      swipeStartX.current = touch.clientX;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStart.current) {
      setZoom(pinchStart.current.scale * (distanceOf(e.touches) / pinchStart.current.distance));
      return;
    }
    if (isDragging && e.touches.length === 1) {
      const touch = e.touches[0];
      setPosition({ x: touch.clientX - dragStart.current.x, y: touch.clientY - dragStart.current.y });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const wasPinching = pinchStart.current !== null;
    pinchStart.current = null;
    setIsDragging(false);
    if (wasPinching) return;

    const touch = e.changedTouches[0];
    // Swipe between photos (only when not zoomed)
    if (swipeStartX.current !== null && count > 1) {
      const dx = touch.clientX - swipeStartX.current;
      swipeStartX.current = null;
      if (Math.abs(dx) > 50) {
        goTo(currentIndex + (dx < 0 ? 1 : -1));
        return;
      }
    }
    // Double tap toggles zoom
    const now = Date.now();
    if (now - lastTap.current < 300) {
      toggleZoom();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
  };

  const chromeButton =
    "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black animate-in fade-in duration-200 sm:bg-black/80 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-black sm:h-[85vh] sm:max-w-lg sm:rounded-xl animate-in zoom-in-95 duration-200">
        {/* Top bar */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-b from-black/70 to-transparent px-3 pb-6 pt-[max(12px,env(safe-area-inset-top))]">
          <span className="h-11 w-11" aria-hidden />
          <div className="min-w-0 text-center text-white">
            <p className="truncate text-sm font-bold">{title}</p>
            {count > 1 && (
              <p className="text-xs text-white/70 tabular-nums">
                {currentIndex + 1} / {count}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className={chromeButton}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Zoomable image */}
        <div
          className={cn(
            "flex flex-1 select-none items-center justify-center overflow-hidden [touch-action:none]",
            isBroken ? "" : scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
          )}
          onMouseDown={isBroken ? undefined : handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          onDoubleClick={isBroken ? undefined : toggleZoom}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {isBroken ? (
            <div className="flex flex-col items-center gap-2 px-6 text-center text-white/70">
              <ImageOff className="h-10 w-10" />
              <p className="text-sm font-bold">Struk sudah dihapus</p>
              <p className="text-xs text-white/50">{brokenHint}</p>
            </div>
          ) : (
            <img
              key={activeImage.src}
              src={activeImage.src}
              alt={activeImage.alt ?? `Struk ${currentIndex + 1}`}
              draggable={false}
              onError={() => setBroken((prev) => new Set(prev).add(activeImage.src))}
              className={cn(
                "pointer-events-none max-h-full max-w-full object-contain",
                !isDragging && "transition-transform duration-200 ease-out",
              )}
              style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${scale})` }}
            />
          )}
        </div>

        {/* Side arrows (desktop and larger phones) */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(currentIndex - 1)}
              aria-label="Struk sebelumnya"
              className={cn(chromeButton, "absolute left-3 top-1/2 z-10 -translate-y-1/2 max-sm:hidden")}
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => goTo(currentIndex + 1)}
              aria-label="Struk berikutnya"
              className={cn(chromeButton, "absolute right-3 top-1/2 z-10 -translate-y-1/2 max-sm:hidden")}
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {/* Bottom controls */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pt-8 pb-[max(16px,env(safe-area-inset-bottom))]">
          {count > 1 && (
            <div className="flex gap-1.5">
              {images.map((img, index) => (
                <button
                  key={`${img.src}-${index}`}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Struk ${index + 1}`}
                  aria-current={index === currentIndex}
                  className={cn(
                    "h-1.5 rounded-full transition-all cursor-pointer",
                    index === currentIndex ? "w-5 bg-white" : "w-1.5 bg-white/40",
                  )}
                />
              ))}
            </div>
          )}
          {!isBroken && (
            <>
              <div className="flex items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setZoom(scale - 0.5)}
                  disabled={scale <= MIN_SCALE}
                  aria-label="Perkecil"
                  className={cn(chromeButton, "bg-transparent")}
                >
                  <ZoomOut className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={resetZoom}
                  className="min-w-14 rounded-full px-2 text-sm font-semibold text-white tabular-nums cursor-pointer"
                  aria-label="Kembali ke ukuran awal"
                >
                  {Math.round(scale * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(scale + 0.5)}
                  disabled={scale >= MAX_SCALE}
                  aria-label="Perbesar"
                  className={cn(chromeButton, "bg-transparent")}
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
              </div>
              {scale === 1 && <p className="text-xs text-white/70">Ketuk 2x atau cubit buat zoom</p>}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
