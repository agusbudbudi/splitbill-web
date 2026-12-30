"use client";

import React, { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { useIsHydrated } from "@/hooks/useClientOnly";

interface ModalFrameProps {
  isOpen: boolean;
  /** Escape or a tap outside. Left out while the modal can't be closed. */
  onDismiss?: () => void;
  role: "dialog" | "alertdialog";
  title: string;
  description?: React.ReactNode;
  /** The buttons. Give the safe one `autoFocus`. */
  children: React.ReactNode;
}

/** Title, one short explanation and the buttons. Shared by the small centered modals. */
export function ModalFrame({ isOpen, onDismiss, role, title, description, children }: ModalFrameProps) {
  const isHydrated = useIsHydrated();
  const id = useId();

  useEffect(() => {
    if (!isOpen || !onDismiss) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onDismiss]);

  if (!isOpen || !isHydrated) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-6"
      onClick={(e) => {
        // Portal clicks still bubble through React to whatever rendered the modal
        e.stopPropagation();
        if (e.target === e.currentTarget) onDismiss?.();
      }}
    >
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        className="max-h-full w-full max-w-[320px] animate-pop-in overflow-y-auto rounded-xl bg-white p-5 text-center motion-reduce:animate-none"
      >
        <h2 id={`${id}-title`} className="text-balance break-words text-lg font-bold text-foreground">
          {title}
        </h2>
        {description && (
          <div id={`${id}-description`} className="mt-1 text-pretty text-sm text-muted-foreground">
            {description}
          </div>
        )}
        <div className="mt-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
