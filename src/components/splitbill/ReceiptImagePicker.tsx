"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Camera, Check, ChevronDown, ChevronUp, ImagePlus, Loader2, RefreshCw, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ScanReceiptSpot } from "@/components/illustrations/spot/ScanReceiptSpot";

interface ReceiptImagePickerProps {
  /** Preview URL to display (data URL or object URL) */
  image: string | null;
  onFileSelect: (file: File, source: "camera" | "gallery") => void;
  onRemove: () => void;
  /** Heading of the empty capture area */
  title?: string;
  /** One line under the heading: what happens with the photo */
  subtitle?: string;
  /** Short photo tips shown as check chips */
  tips?: string[];
  /** Optional content rendered below the preview once an image is selected */
  footerNote?: React.ReactNode;
  accept?: string;
  /** Shows a busy state instead of the picker (e.g. while an upload is in flight) */
  isLoading?: boolean;
  /** Collapse the preview to a thumbnail row (e.g. once a scan result is shown) */
  compact?: boolean;
  loadingText?: string;
}

const DEFAULT_TIPS = ["Terang", "Lurus", "Gak kepotong"];

export const ReceiptImagePicker = ({
  image,
  onFileSelect,
  onRemove,
  title = "Foto struknya",
  subtitle = "Tap di sini buat buka kamera.",
  tips = DEFAULT_TIPS,
  footerNote,
  accept = "image/*",
  isLoading = false,
  loadingText = "Mengupload struk...",
  compact = false,
}: ReceiptImagePickerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const reduceMotion = useReducedMotion();

  // Thumbnail <-> full preview: the frame's height animates straight from one
  // to the other (measured), while the two layouts crossfade.
  const [previewHeight, setPreviewHeight] = useState<number | "auto">("auto");
  const previewObserver = useRef<ResizeObserver | null>(null);
  const observePreview = useCallback((el: HTMLDivElement | null) => {
    previewObserver.current?.disconnect();
    if (!el) return;
    previewObserver.current = new ResizeObserver(() => setPreviewHeight(el.offsetHeight));
    previewObserver.current.observe(el);
  }, []);

  const handleChange =
    (source: "camera" | "gallery") => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFileSelect(file, source);
      e.target.value = "";
    };

  const openCamera = () => {
    if (!isLoading) cameraInputRef.current?.click();
  };

  // Desktop: dropping a photo onto the area works like picking from the gallery.
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/") && !isLoading) onFileSelect(file, "gallery");
  };

  // Shared by both states; "Ganti foto" in the preview opens the gallery input,
  // which on phones also offers the camera.
  const hiddenInputs = (
    <>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleChange("gallery")}
          accept={accept}
          className="hidden"
        />
        <input
          type="file"
          ref={cameraInputRef}
          onChange={handleChange("camera")}
          accept={accept}
          capture="environment"
          className="hidden"
        />
    </>
  );

  if (!image) {
    return (
      <>
        {/* Capture area: the whole area opens the camera */}
        <div
          role="button"
          tabIndex={isLoading ? -1 : 0}
          aria-label="Buka kamera untuk foto struk"
          aria-busy={isLoading || undefined}
          onClick={openCamera}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openCamera();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "rounded-sm border border-dashed border-primary/25 bg-primary/5 px-4 py-6 flex flex-col items-center text-center cursor-pointer transition-colors hover:bg-primary/10 active:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
            isDragging && "border-primary bg-primary/10",
            isLoading && "pointer-events-none",
          )}
        >
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <p className="text-sm font-bold text-primary">{loadingText}</p>
            </div>
          ) : (
            <>
              <ScanReceiptSpot className="w-24 h-24" />
              <p className="mt-2 text-base font-bold text-foreground">
                {isDragging ? "Lepas fotonya di sini" : title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground max-w-[280px]">{subtitle}</p>

              <span className="mt-4 inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-sm font-bold text-white">
                <Camera className="w-4 h-4" />
                Buka kamera
              </span>

              {tips.length > 0 && (
                <ul className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1">
                  {tips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-center gap-1 text-xs font-medium text-muted-foreground"
                    >
                      <Check className="w-3.5 h-3.5 text-success" />
                      {tip}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Secondary: a photo that is already in the gallery */}
        {!isLoading && (
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            className="w-full h-12 border-primary/15 text-foreground font-semibold text-sm"
          >
            <ImagePlus className="w-4 h-4 mr-2 text-primary" />
            Pilih dari galeri
          </Button>
        )}

        {hiddenInputs}
      </>
    );
  }

  const removeButton = (
    <button
      type="button"
      onClick={onRemove}
      aria-label="Hapus foto struk"
      className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center backdrop-blur-md cursor-pointer after:absolute after:-inset-1.5 after:content-['']"
    >
      <X className="w-4 h-4" />
    </button>
  );

  const showThumb = compact && !isExpanded;
  const fade = { duration: reduceMotion ? 0 : 0.18 };

  const thumbRow = (
    <div className="flex items-center gap-3 p-2.5">
      <img src={image} alt="Foto struk" className="h-16 w-12 shrink-0 rounded-[4px] object-cover object-top bg-white" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-foreground">Foto struk</p>
        <p className="text-xs text-muted-foreground">Dipakai untuk hasil scan di bawah</p>
      </div>
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        aria-expanded={false}
        className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-primary cursor-pointer"
      >
        Lihat
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  const fullPreview = (
    <>
      <div className="relative flex items-center justify-center p-3">
        <img
          src={image}
          alt="Foto struk"
          className={cn(
            "max-w-full max-h-[320px] w-auto h-auto rounded-[4px] object-contain bg-white shadow-[0_1px_3px_rgba(15,23,42,0.12)]",
            isLoading && "opacity-50",
          )}
        />
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/30">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
            <p className="text-xs font-bold text-white drop-shadow">{loadingText}</p>
          </div>
        )}
        {!isLoading && removeButton}
        {!isLoading && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 flex h-9 items-center gap-1.5 rounded-full bg-black/55 px-3.5 text-xs font-bold text-white backdrop-blur-md cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Ganti foto
          </button>
        )}
        {compact && (
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            aria-expanded
            className="absolute top-2 left-2 flex h-9 items-center gap-1 rounded-full bg-black/55 px-3 text-xs font-bold text-white backdrop-blur-md cursor-pointer"
          >
            Kecilkan
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {footerNote && <div className="border-t border-slate-200/70 bg-white px-3 py-2.5">{footerNote}</div>}
    </>
  );

  return (
    <motion.div
      initial={false}
      animate={{ height: previewHeight }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-sm bg-slate-100"
    >
      <div ref={observePreview} className="relative">
        {/* popLayout takes the leaving layout out of flow, so the measured height is the new one */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={showThumb ? "thumb" : "full"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            {showThumb ? thumbRow : fullPreview}
          </motion.div>
        </AnimatePresence>
      </div>
      {hiddenInputs}
    </motion.div>
  );
};
