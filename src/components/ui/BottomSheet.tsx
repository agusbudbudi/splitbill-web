"use client";

import React, { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { useIsHydrated } from "@/hooks/useClientOnly";
import { cn } from "@/lib/utils";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  /** One short line under the title. */
  description?: string;
  /** Names the sheet for screen readers when there is no `title`. */
  ariaLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Ignored when fullScreen is true. */
  maxHeight?: string;
  /**
   * Arrow on the left instead of the X on the right. Defaults to true for full
   * screen sheets, and when `onBack` or `headerAction` is given.
   */
  showBackButton?: boolean;
  /** Header back arrow handler, for multi-step sheets. Defaults to onClose; overlay still calls onClose. */
  onBack?: () => void;
  /** Optional custom control on the header's right side (e.g. a delete button), shown alongside the back button. */
  headerAction?: React.ReactNode;
  /** Optional content flush under the header, full modal width, outside the scrollable/padded area (e.g. a step progress bar). */
  subHeader?: React.ReactNode;
  /**
   * Edge-to-edge, no rounded corners, no drag handle — for flows that need
   * the full viewport on mobile (e.g. multi-field forms, image pickers).
   * Desktop still renders as a capped-height centered modal either way.
   */
  fullScreen?: boolean;
  /**
   * false = the user cannot dismiss it: no X, no overlay tap, no Escape, no
   * pull-down. The only way out is an action inside (e.g. the footer CTA).
   */
  dismissible?: boolean;
}

const DESKTOP_QUERY = "(min-width: 1024px)";

const subscribeDesktop = (onChange: () => void) => {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const useIsDesktop = () =>
  useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => false);

/** How far (px) or how fast (px/s) to pull the sheet down to close it. */
const CLOSE_OFFSET = 110;
const CLOSE_VELOCITY = 600;

const ICON_BUTTON_CLASS =
  "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

/**
 * Open sheets across the app. Body scroll is locked while any is open, so a
 * nested sheet closing (e.g. FriendForm inside a bucket sheet) doesn't unlock
 * the page under the outer one, and closed sheets never touch it.
 */
let openSheetCount = 0;

export const BottomSheet = ({
  isOpen,
  onClose,
  title,
  description,
  ariaLabel,
  children,
  footer,
  maxHeight = "90dvh",
  onBack,
  headerAction,
  subHeader,
  fullScreen = false,
  dismissible = true,
  showBackButton = fullScreen || !!onBack || !!headerAction,
}: BottomSheetProps) => {
  const isHydrated = useIsHydrated();
  const isDesktop = useIsDesktop();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  const dismissibleRef = useRef(dismissible);
  useEffect(() => {
    dismissibleRef.current = dismissible;
  }, [dismissible]);

  useEffect(() => {
    if (!isOpen) return;
    openSheetCount += 1;
    document.body.style.overflow = "hidden";
    return () => {
      openSheetCount = Math.max(0, openSheetCount - 1);
      if (openSheetCount === 0) document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Escape, and keyboard focus that moves into the sheet and back out again
  useEffect(() => {
    if (!isOpen || !isHydrated) return;
    const panel = panelRef.current;
    const opener = document.activeElement as HTMLElement | null;
    // An autoFocus field inside already has it
    if (panel && !panel.contains(opener)) panel.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !dismissibleRef.current) return;
      // Only the one on top: a sheet or modal opened from here comes later in the page
      const dialogs = document.querySelectorAll('[aria-modal="true"]');
      if (dialogs[dialogs.length - 1] === panelRef.current) onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const active = document.activeElement;
      const isFocusLeftBehind = !active || active === document.body || !!panel?.contains(active);
      if (isFocusLeftBehind && opener?.isConnected && !panel?.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen, isHydrated]);

  if (!isHydrated) return null;

  const canDrag = !fullScreen && !isDesktop && dismissible;
  const startDrag = canDrag ? (e: React.PointerEvent) => dragControls.start(e) : undefined;
  const handleDragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
    if (offset.y > CLOSE_OFFSET || (offset.y > 0 && velocity.y > CLOSE_VELOCITY)) onClose();
  };

  const hasHeader = !!title || showBackButton || !!headerAction;

  const panelMotion = reduceMotion
    ? {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.15 },
    }
    : isDesktop
      ? {
        initial: { opacity: 0, scale: 0.96, y: 12 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.96, y: 12 },
        transition: { duration: 0.2, ease: "easeOut" as const },
      }
      : {
        initial: { y: "100%" },
        animate: { y: 0 },
        exit: { y: "100%" },
        transition: { duration: 0.3, ease: "easeOut" as const },
      };

  const closeButton = (
    <button type="button" aria-label="Tutup" onClick={onClose} className={ICON_BUTTON_CLASS}>
      <X className="h-5 w-5" aria-hidden />
    </button>
  );

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-center items-end lg:items-center pointer-events-auto">
          {/* Overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/50"
            onClick={dismissible ? onClose : undefined}
          />

          {/* Sheet / Modal Content */}
          <motion.div
            key="panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? `${id}-title` : undefined}
            aria-label={title ? undefined : ariaLabel}
            aria-describedby={description ? `${id}-description` : undefined}
            tabIndex={-1}
            {...panelMotion}
            drag={canDrag ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            onDragEnd={handleDragEnd}
            className={cn(
              "relative flex w-full max-w-[600px] flex-col overflow-hidden bg-white outline-none lg:my-8 lg:max-w-lg lg:rounded-sm",
              fullScreen ? "h-[100dvh] lg:h-auto lg:max-h-[85vh]" : "rounded-t-sm",
            )}
            style={fullScreen ? undefined : { maxHeight }}
          >
            {/* Handle and header: pull down to close */}
            <div onPointerDown={startDrag} className={cn("shrink-0", canDrag && "touch-none")}>
              {!fullScreen && dismissible && (
                <div aria-hidden className={cn("flex justify-center pt-2 lg:hidden", !hasHeader && "pb-2")}>
                  <div className="h-1 w-10 rounded-full bg-slate-300" />
                </div>
              )}

              {hasHeader && (
                <div className="flex min-h-14 items-center gap-1 border-b border-slate-200/70 px-4 py-1.5">
                  {showBackButton && (
                    <button
                      type="button"
                      aria-label="Kembali"
                      onClick={onBack ?? onClose}
                      className={cn(ICON_BUTTON_CLASS, "-ml-3")}
                    >
                      <ArrowLeft className="h-5 w-5" aria-hidden />
                    </button>
                  )}
                  <div className="min-w-0 flex-1 py-1">
                    {title && (
                      <h2 id={`${id}-title`} className="break-words text-lg font-bold leading-snug text-foreground">
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p id={`${id}-description`} className="text-pretty text-xs text-muted-foreground">
                        {description}
                      </p>
                    )}
                  </div>
                  {(headerAction || (!showBackButton && dismissible)) && (
                    <div className="-mr-3 flex shrink-0">{headerAction ?? closeButton}</div>
                  )}
                </div>
              )}
            </div>

            {/* No header, still a way out */}
            {!hasHeader && dismissible && <div className="absolute right-1 top-1 z-10">{closeButton}</div>}

            {/* Sub-header (e.g. step progress) — flush under header, full width */}
            {subHeader && <div className="shrink-0 border-b border-slate-200/70">{subHeader}</div>}

            {/* Scrollable Content. Without a footer it also clears the home indicator. */}
            <div
              className={cn(
                "flex-1 overflow-y-auto overscroll-contain p-4",
                !footer && "pb-[var(--safe-bottom)] lg:pb-4",
              )}
            >
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="shrink-0 border-t border-slate-200/70 bg-white px-4 pb-[var(--safe-bottom)] pt-3 lg:pb-4 lg:pt-4">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
