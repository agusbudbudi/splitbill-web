"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { ModalFrame } from "@/components/ui/ModalFrame";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** A short question: "Hapus item ini?" */
  title: string;
  /** What happens next, in one sentence. */
  description?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  /** "danger" = red confirm button, for deleting or losing something. */
  tone?: "default" | "danger";
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Ya, simpan",
  cancelText = "Batal",
  isLoading = false,
  tone = "default",
}: ConfirmationModalProps) {
  return (
    <ModalFrame
      isOpen={isOpen}
      onDismiss={isLoading ? undefined : onClose}
      role="alertdialog"
      title={title}
      description={description}
    >
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          disabled={isLoading}
          autoFocus
          className="h-12 bg-slate-100 px-3 font-bold text-foreground hover:bg-slate-200 hover:text-foreground"
        >
          {cancelText}
        </Button>
        <Button
          type="button"
          variant={tone === "danger" ? "destructive" : "default"}
          onClick={onConfirm}
          loading={isLoading}
          className="h-12 px-3 font-bold"
        >
          {confirmText}
        </Button>
      </div>
    </ModalFrame>
  );
}
