"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, LogIn, MessageCircle, Crown, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn, getAvatarUrl, isNativeAppWebView } from "@/lib/utils";
import { useAuthStore } from "@/lib/stores/authStore";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/lib/stores/uiStore";
import { VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";

interface HeaderProps {
  title?: string;
  subtitle?: string;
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
}

export const Header = ({
  title,
  subtitle,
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
}: HeaderProps) => {
  const router = useRouter();
  const { user, isAuthenticated, initialize } = useAuthStore();
  const { isPWABannerVisible, headerColor } = useUIStore();
  const [scrolled, setScrolled] = React.useState(false);
  const [isNativeApp, setIsNativeApp] = React.useState(false);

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
        "z-50 w-full flex flex-col items-center bg-primary pointer-events-auto transition-all duration-500 mx-auto",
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
                  <>
                    {onBack ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Kembali"
                        className="rounded-full h-10 w-10 hover:bg-white/10 transition-colors cursor-pointer"
                        onClick={onBack}
                      >
                        <ArrowLeft className="w-5 h-5 text-white" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Kembali"
                        className="rounded-full h-10 w-10 hover:bg-white/10 transition-colors cursor-pointer"
                        onClick={() => router.back()}
                      >
                        <ArrowLeft className="w-5 h-5 text-white" />
                      </Button>
                    )}
                  </>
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
                    className="max-w-full truncate font-bold text-lg lg:text-xl tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-1 duration-200 motion-reduce:animate-none"
                  >
                    {title}
                  </span>
                )}
                {subtitle && (
                  <span className="text-[10px] lg:text-[10px] font-bold text-white/100 uppercase tracking-[0.2em] -mt-0.5">
                    {subtitle}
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
                  href="/"
                  className="flex items-center gap-2 group"
                  aria-label="SplitBill Home"
                >
                  <Image
                    src={logoSrc}
                    alt="SplitBill Logo"
                    width={130}
                    height={36}
                    className="h-8 lg:h-9 w-auto"
                    priority
                  />
                </Link>
              </div>

              <div className="flex items-center gap-3 lg:gap-5">

                {isAuthenticated ? (
                  <Link
                    href="/member/profile"
                    aria-label="Buka profil"
                    className={cn(
                      "group relative after:absolute after:-inset-1.5 after:content-[''] flex items-center justify-center rounded-full transition-all duration-300",
                      user?.subscriptionStatus === "active"
                        ? "w-9 h-9 lg:w-10 lg:h-10 p-[2px] bg-gradient-gold shadow-[0_0_10px_rgba(246,226,122,0.4)] hover:scale-105"
                        : "w-8 h-8 lg:w-9 lg:h-9 border-2 border-white/30 hover:border-white bg-white/10 backdrop-blur-sm",
                    )}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-white/20">
                      <img
                        src={getAvatarUrl(user)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {user?.subscriptionStatus === "active" && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 z-10 p-[1px]">
                        <VipMiniIcon className="w-full h-full" title="VIP" />
                      </div>
                    )}
                  </Link>
                ) : (
                  <Link href="/login">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white hover:text-white hover:bg-white/10 h-8 lg:h-10 px-3 lg:px-5 rounded-sm lg:rounded-lg"
                    >
                      <LogIn className="w-4 h-4 lg:w-4.5 lg:h-4.5 mr-1.5" />
                      <span className="text-xs lg:text-sm font-bold">Masuk</span>
                    </Button>
                  </Link>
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
