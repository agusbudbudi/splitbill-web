"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Eye, ImageOff } from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils";
import { ReceiptImageViewer } from "./ReceiptImageViewer";
import { BackendReceiptImage } from "@/lib/api/split-bills";
import { API_BASE_URL } from "@/lib/constants";

interface UploadedStrukSectionProps {
  images: BackendReceiptImage[];
}

/** Backend may return a path relative to its own origin (e.g. "/api/split-bills/.../images/...");
 *  resolve it against the API host instead of letting the browser default to the frontend origin. */
export const resolveImageUrl = (url: string) =>
  url.startsWith("/") ? `${API_BASE_URL}${url}` : url;

const getFileName = (url: string, mimeType: string, idx: number) => {
  try {
    const path = new URL(url, API_BASE_URL).pathname;
    const base = path.substring(path.lastIndexOf("/") + 1);
    if (base) return decodeURIComponent(base);
  } catch {
    // malformed URL, fall through to generated name
  }
  const ext = mimeType?.split("/")[1] || "jpg";
  return `Struk-${idx + 1}.${ext}`;
};

export const UploadedStrukSection: React.FC<UploadedStrukSectionProps> = ({
  images,
}) => {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Set<string>>(new Set());
  const closeViewer = useCallback(() => setViewerIndex(null), []);
  const viewerImages = useMemo(
    () => (images ?? []).map((img, idx) => ({ src: resolveImageUrl(img.url), alt: `Struk ${idx + 1}` })),
    [images],
  );

  if (!images || images.length === 0) return null;

  const markBroken = (key: string) =>
    setBrokenIds((prev) => new Set(prev).add(key));

  return (
    <>
      <div className="space-y-0.5 px-1">
        <h3 className="text-base font-bold text-foreground">Struk diunggah</h3>
        <p className="text-xs text-muted-foreground">
          Struk cuma tersimpan 7 hari sejak diunggah.
        </p>
      </div>
      <div className="divide-y divide-slate-100 px-1 mt-2">
        {images.map((img, idx) => {
          const key = img.id || String(idx);
          const isDeleted = brokenIds.has(key);

          return (
            <div key={key} className="py-2.5 flex items-center gap-3">
              {isDeleted ? (
                <div className="w-12 h-12 rounded-md bg-slate-50 border border-dashed border-slate-300 shrink-0 flex items-center justify-center">
                  <ImageOff className="w-5 h-5 text-muted-foreground" />
                </div>
              ) : (
                <button
                  onClick={() => setViewerIndex(idx)}
                  className="w-12 h-12 rounded-md overflow-hidden bg-white border border-slate-200 shrink-0 cursor-pointer"
                >
                  <img
                    src={resolveImageUrl(img.url)}
                    alt={`Struk ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={() => markBroken(key)}
                  />
                </button>
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-sm font-semibold truncate",
                    isDeleted
                      ? "text-muted-foreground line-through"
                      : "text-foreground",
                  )}
                >
                  {getFileName(img.url, img.mimeType, idx)}
                </p>
                <p
                  className={cn(
                    "text-xs",
                    isDeleted ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {isDeleted
                    ? "Struk sudah dihapus"
                    : formatRelativeTime(img.uploadedAt)}
                </p>
              </div>
              {!isDeleted && (
                <button
                  type="button"
                  onClick={() => setViewerIndex(idx)}
                  aria-label={`Lihat struk ${idx + 1}`}
                  className="shrink-0 h-10 flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 text-sm font-bold text-primary hover:bg-primary/15 transition-colors active:scale-95 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  Lihat
                </button>
              )}
            </div>
          );
        })}
      </div>

      <ReceiptImageViewer
        images={viewerImages}
        openIndex={viewerIndex}
        onClose={closeViewer}
        title="Struk diunggah"
      />
    </>
  );
};

