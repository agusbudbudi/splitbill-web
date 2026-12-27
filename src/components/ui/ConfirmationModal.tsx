import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  icon: LucideIcon;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClassName?: string;
  isLoading?: boolean;
  /** "danger" = red icon and confirm (deletes). Inferred from a destructive confirmButtonClassName. */
  tone?: "default" | "danger";
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  icon: Icon,
  confirmText = "Ya, Simpan",
  cancelText = "Batal",
  confirmButtonClassName,
  isLoading = false,
  tone,
}: ConfirmationModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Escape cancels (unless an action is in flight)
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen || !mounted) return null;

  // Callers that already pass a red confirm button get the danger look everywhere
  const resolvedTone = tone ?? (confirmButtonClassName?.includes("destructive") ? "danger" : "default");
  const isDanger = resolvedTone === "danger";

  return createPortal(
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) onClose();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        className="w-full max-w-sm rounded-xl bg-white p-6 animate-in zoom-in-95 duration-200"
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              "flex h-14 w-14 items-center justify-center rounded-full",
              isDanger ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
            )}
          >
            <Icon className="h-7 w-7" />
          </div>
          <h3 id="confirmation-title" className="mt-4 text-lg font-bold text-foreground text-balance">
            {title}
          </h3>
          <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</div>
          <div className="mt-6 flex w-full gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="h-12 flex-1 border-slate-200 font-semibold text-foreground cursor-pointer"
            >
              {cancelText}
            </Button>
            <Button
              onClick={onConfirm}
              loading={isLoading}
              className={cn(
                "h-12 flex-1 font-bold cursor-pointer",
                isDanger ? "bg-destructive text-white hover:bg-destructive/90" : "bg-primary text-white",
                confirmButtonClassName,
                "shadow-none",
              )}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
