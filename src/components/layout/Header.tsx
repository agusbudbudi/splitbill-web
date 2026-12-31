"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, LogIn, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn, getAvatarUrl, isNativeAppWebView } from "@/lib/utils";
import { useAuthStore } from "@/lib/stores/authStore";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/lib/stores/uiStore";
import { VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  children?: React.ReactNode;
  className?: string;
  transparent?: boolean;
  rightContent?: React.ReactNode;
  leftContent?: React.ReactNode;
  alignTitle?: "center" | "left";
  sticky?: boolean;
  wide?: boolean;
  containerClassName?: string;
  logoSrc?: string;
  /** Where the logo goes. */
  homeHref?: string;
}

export const Header = ({
  title,
  showBackButton,
  onBack,
  children,
  className,
  transparent = false,
  rightContent,
  leftContent,
  alignTitle = "center",
  sticky = true,
  wide = false,
  containerClassName,
  logoSrc = "/img/split-bill-logo-basic.png",
  homeHref = "/",
}: HeaderProps) => {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized, initialize } = useAuthStore();
  const { headerColor } = useUIStore();
  const [isNativeApp, setIsNativeApp] = React.useState(false);

  const isVip = user?.subscriptionStatus === "active";

  useEffect(() => {
    // Initialize auth state on mount (only runs once)
    initialize();
  }, []);

  useEffect(() => {
    setIsNativeApp(isNativeAppWebView());
  }, []);

  // A sticky header lets the page scroll underneath it, and iOS 26 standalone
  // PWAs then draw their scroll-edge fade over the status bar (washing out the
  // header). A fixed header plus a spacer of its measured height keeps content
  // out from under it. Until measured, the spacer uses the mobile height.
  const [headerHeight, setHeaderHeight] = React.useState<number | null>(null);
  const observerRef = React.useRef<ResizeObserver | null>(null);
  const headerRef = React.useCallback((node: HTMLElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node) return;
    const measure = () => setHeaderHeight(node.offsetHeight);
    measure();
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(node);
  }, []);

  // Native shell renders its own header — avoid a duplicate here, on every
  // page that uses this component (not just /member).
  if (isNativeApp) return null;

  return (
    <>
    <header
      ref={sticky ? headerRef : undefined}
      className={cn(
        "z-50 w-full flex flex-col items-center bg-primary pointer-events-auto transition-colors duration-300 mx-auto",
        sticky && "fixed inset-x-0 top-0",
        wide ? "max-w-full" : "max-w-[600px]",
        className,
      )}
      style={headerColor ? { backgroundColor: headerColor } : undefined}
    >
      {!wide && (
        <div className="hidden lg:flex w-full items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-amber-800 text-xs font-medium">
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>Biar lebih sat-set, mending buka web ini di HP aja guys! 📱✨</span>
        </div>
      )}
      <div
        className={cn(
          "w-full mx-auto text-white transition-colors duration-300 pt-safe",
          containerClassName ?? (wide ? "max-w-[600px] lg:max-w-7xl" : "max-w-[600px]")
        )}
      >
        <div className={cn("flex h-14 lg:h-16 items-center gap-4", containerClassName ? "" : "px-4")}>
          {title || showBackButton ? (
            <div className="flex-1 flex items-center justify-between gap-2">
              <div className="w-10 flex items-center">
                {showBackButton && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Kembali"
                    className="relative rounded-full hover:bg-white/10 after:absolute after:-inset-0.5 after:content-['']"
                    onClick={onBack ?? (() => router.back())}
                  >
                    <ArrowLeft className="w-5 h-5 text-white" />
                  </Button>
                )}
              </div>

              <div
                className={cn(
                  "flex-1 min-w-0 flex flex-col",
                  alignTitle === "center"
                    ? "items-center text-center"
                    : "items-start text-left",
                )}
              >
                {title && (
                  <span
                    key={title}
                    className="max-w-full truncate font-bold text-lg lg:text-xl tracking-tight leading-tight"
                  >
                    {title}
                  </span>
                )}
              </div>

              <div className="min-w-[40px] flex items-center justify-end">
                {rightContent}
              </div>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-1">
                {leftContent}
                <Link
                  href={homeHref}
                  className="relative flex items-center rounded-[8px] after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  aria-label="SplitBill, ke beranda"
                >
                  <Image
                    src={logoSrc}
                    alt=""
                    width={130}
                    height={36}
                    className="h-8 lg:h-9 w-auto"
                    priority
                  />
                </Link>
              </div>

              <div className="flex items-center">
                {!isInitialized ? (
                  // Not known yet: no "Masuk" that turns into an avatar
                  <span className="h-9 w-9 animate-pulse rounded-full bg-white/30 motion-reduce:animate-none" />
                ) : isAuthenticated ? (
                  <Link
                    href="/member/profile"
                    aria-label="Buka profil"
                    className={cn(
                      "relative h-9 w-9 rounded-full transition-transform after:absolute after:-inset-1 after:content-[''] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none",
                      isVip ? "bg-gradient-gold p-0.5" : "border-2 border-white/60",
                    )}
                  >
                    <img
                      src={getAvatarUrl(user)}
                      alt=""
                      className="h-full w-full rounded-full bg-slate-50 object-cover"
                    />
                    {isVip && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white p-px">
                        <VipMiniIcon className="h-full w-full" title="VIP" />
                      </span>
                    )}
                  </Link>
                ) : (
                  <Button href="/login" variant="ghost" className="px-3 text-white hover:bg-white/10 hover:text-white">
                    <LogIn className="mr-1.5 h-4 w-4" aria-hidden />
                    Masuk
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
        {children}
      </div>
    </header>
    {sticky && (
      <div
        aria-hidden
        className={cn("w-full shrink-0", headerHeight === null && "h-[calc(3.5rem+env(safe-area-inset-top))]")}
        style={headerHeight !== null ? { height: headerHeight } : undefined}
      />
    )}
    </>
  );
};
