"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ArrowRight, Zap, ChevronDown } from "lucide-react";
import { cn, getAvatarUrl } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

import { useAuthStore } from "@/lib/stores/authStore";
import { usePWA } from "@/hooks/usePWA";
import { useIsNativeApp, useSessionFlag } from "@/hooks/useClientOnly";
import { useNavFeatures } from "@/hooks/useNavFeatures";
import { scrollBelowHeader } from "@/lib/landing/scroll";
import { getTone } from "@/lib/landing/tones";
import { isUnoptimizableSrc } from "@/lib/landing/image";
import { AllFeaturesMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import type { NavFeature } from "@/lib/landing/navFeatures";
import { usePathname, useRouter } from "next/navigation";
import { VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";

interface NavLink {
  label: string;
  href: string;
  badge?: string;
}

const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: "Fitur", href: "#fitur" },
  { label: "Cara Pakai", href: "#cara-pakai" },
  { label: "Testimoni", href: "#testimoni" },
  { label: "Member", href: "/subscription", badge: "VIP" },
];

interface FeatureShortcut {
  imageSrc: string;
  title: string;
  description: string;
  href: string;
  bgLight: string;
  badge?: string;
  wide?: boolean;
}

// Shortcuts shown in the "Fitur" tray: the active landing features, so the header
// doubles as quick nav, plus this hardcoded landing page (not a separate tool).
// It takes a full-width row when needed to keep the 2-col grid even.
// CMS hrefs are free text, so duplicates are dropped: href is the tray's React key.
const LIBURAN_HREF = "/split-bill-liburan";

const buildFeatureShortcuts = (features: NavFeature[]): FeatureShortcut[] => {
  const seen = new Set([LIBURAN_HREF]);
  const unique = features.filter(({ href }) => !seen.has(href) && seen.add(href));
  return [
    ...unique.map(({ imageUrl, title, description, href, tone, badge }) => ({
      imageSrc: imageUrl,
      title,
      description,
      href,
      bgLight: getTone(tone).cardIcon,
      badge,
    })),
    {
      imageSrc: "/img/menu-split-later.png",
      title: "Split Bill Liburan",
      description: "Atur patungan trip bareng teman, dari tiket, penginapan, sampai makan.",
      href: LIBURAN_HREF,
      bgLight: "bg-sky-100/90",
      wide: unique.length % 2 === 0,
    },
  ];
};

// "Cara Pakai" tray: one guide per active feature that has a guide page.
interface GuideShortcut {
  imageSrc: string;
  title: string;
  description: string;
  href: string;
  bgLight: string;
}

const buildGuideShortcuts = (features: NavFeature[]): GuideShortcut[] => {
  const seen = new Set<string>();
  return features
    .filter(({ guideHref }) => !!guideHref?.trim() && !seen.has(guideHref) && seen.add(guideHref))
    .map(({ imageUrl, title, description, guideHref, tone }) => ({
      imageSrc: imageUrl,
      title,
      description,
      href: guideHref,
      bgLight: getTone(tone).cardIcon,
    }));
};

/** Desktop nav items that open a full-width tray instead of scrolling. */
type TrayKey = "fitur" | "caraPakai";
const TRAY_BY_HREF: Record<string, TrayKey> = { "#fitur": "fitur", "#cara-pakai": "caraPakai" };

// Badges are free text in the CMS; the tray displays them uppercase either way.
const isNewBadge = (badge: string) => /^(new|baru)$/i.test(badge.trim());

const FeatureShortcutsSkeleton = () => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="flex items-center gap-3 p-2.5" aria-hidden>
        <div className="w-10 h-10 shrink-0 rounded-sm bg-slate-100 animate-pulse" />
        <div className="h-3 w-20 rounded-sm bg-slate-100 animate-pulse" />
      </div>
    ))}
  </>
);

const TrayBadge = ({ badge }: { badge: string }) => (
  <span
    className={cn(
      "shrink-0 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full",
      isNewBadge(badge) ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
    )}
  >
    {badge}
  </span>
);

const TraySkeleton = () => (
  <>
    <div className="row-span-2 rounded-md bg-slate-50 p-5 space-y-3" aria-hidden>
      <div className="w-16 h-16 rounded-md bg-slate-100 animate-pulse" />
      <div className="h-4 w-28 rounded-sm bg-slate-100 animate-pulse" />
      <div className="h-3 w-full rounded-sm bg-slate-100 animate-pulse opacity-70" />
    </div>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex items-start gap-3.5 p-3" aria-hidden>
        <div className="w-12 h-12 shrink-0 rounded-md bg-slate-100 animate-pulse" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-3.5 w-24 rounded-sm bg-slate-100 animate-pulse" />
          <div className="h-3 w-full rounded-sm bg-slate-100 animate-pulse opacity-70" />
        </div>
      </div>
    ))}
  </>
);

interface AuthCTAProps {
  user: ReturnType<typeof useAuthStore.getState>["user"];
  isLoggedIn: boolean;
  className?: string;
}

const AuthCTA = ({ user, isLoggedIn, className }: AuthCTAProps) => (
  <>
    {isLoggedIn ? (
      <Link
        href="/member"
        className={cn(
          "group relative flex items-center justify-center rounded-full transition-all duration-300 w-9 h-9 border-2 border-slate-200 hover:border-primary bg-slate-50 backdrop-blur-sm",
          user?.subscriptionStatus === "active" && "p-[2px] bg-gradient-gold shadow-[0_0_10px_rgba(246,226,122,0.4)]",
          className
        )}
        aria-label="Ke Dashboard Member"
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-slate-100">
          <img
            src={getAvatarUrl(user)}
            alt="Avatar Profil"
            className="w-full h-full object-cover"
          />
        </div>
        {user?.subscriptionStatus === "active" && (
          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 z-10 p-[1px]">
            <VipMiniIcon className="w-full h-full" />
          </div>
        )}
      </Link>
    ) : (
      <Link
        href="/login"
        className={cn(
          "px-4 py-2 rounded-sm text-sm font-bold text-primary hover:bg-slate-100 transition-all duration-200",
          className
        )}
      >
        Masuk
      </Link>
    )}
  </>
);

interface HomepageNavbarProps {
  /** Nav links shown in desktop bar + mobile drawer. Defaults to the homepage's full link set. */
  navLinks?: NavLink[];
  /** Href for the "Mulai Gratis" CTA (desktop + mobile). Defaults to /split-bill. */
  ctaHref?: string;
  /** Path on which "#anchor" links should scroll-in-place instead of navigating there first. Defaults to "/" (homepage). */
  scrollPath?: string;
  /** "Fitur" tray items, for pages that already have the landing content. Otherwise fetched when the tray first opens. */
  features?: NavFeature[];
}

export const HomepageNavbar = ({
  navLinks = DEFAULT_NAV_LINKS,
  ctaHref = "/split-bill",
  scrollPath = "/",
  features,
}: HomepageNavbarProps = {}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Hover wins over a pinned (clicked) tray, so moving across the nav previews the others
  const [trayHover, setTrayHover] = useState<TrayKey | null>(null);
  const [trayPinned, setTrayPinned] = useState<TrayKey | null>(null);
  const openTray = trayHover ?? trayPinned;
  // Mobile drawer accordion: one section (Fitur / Cara Pakai) open at a time
  const [mobileTray, setMobileTray] = useState<TrayKey | null>(null);
  const fetchedFeatures = useNavFeatures(!features && (openTray !== null || mobileTray !== null));
  const trayFeatures = features ?? fetchedFeatures;
  const featureShortcuts = trayFeatures ? buildFeatureShortcuts(trayFeatures) : [];
  // Desktop tray: Split Bill (or the first feature, if the CMS drops it) leads
  const featuredShortcut =
    featureShortcuts.find((f) => f.href === "/split-bill") ?? featureShortcuts[0];
  const otherShortcuts = featureShortcuts.filter((f) => f !== featuredShortcut);
  const guideShortcuts = trayFeatures ? buildGuideShortcuts(trayFeatures) : [];
  const featuredGuide =
    guideShortcuts.find((g) => g.href === "/split-bill/cara-pakai") ?? guideShortcuts[0];
  const otherGuides = guideShortcuts.filter((g) => g !== featuredGuide);
  const [headerHeight, setHeaderHeight] = useState(64);
  const headerRef = useRef<HTMLElement>(null);
  const trayRefs = useRef<Partial<Record<TrayKey, HTMLDivElement | null>>>({});
  const trayCloseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { user, isAuthenticated, isInitialized, initialize } = useAuthStore();
  const { isInstallable, isStandalone, isIOS, installPWA } = usePWA();
  const [pwaHidden, setPwaHidden] = useState(false);
  const pwaDismissedThisSession = useSessionFlag("pwa_dismissed");
  const isNativeApp = useIsNativeApp();
  // Rely strictly on browser's native install readiness or iOS device flags
  const showPwaBanner =
    isAuthenticated && !isStandalone && (isInstallable || isIOS) && !pwaDismissedThisSession && !pwaHidden;

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handlePwaInstall = async () => {
    if (isIOS) {
      alert(
        "Untuk menginstall aplikasi di iOS:\n1. Tap tombol Share ⎋ di browser Anda\n2. Pilih 'Add to Home Screen' (Tambah ke Layar Utama) ⊞"
      );
    } else if (isInstallable) {
      const outcome = await installPWA();
      if (outcome === "accepted") {
        setPwaHidden(true);
      }
    } else {
      // Fallback for Desktop browser simulation / Localhost / Production where beforeinstallprompt hasn't fired yet
      alert(
        "Untuk menginstall aplikasi di Desktop / Android:\n1. Klik ikon Install ⊕ / Titik Tiga ⋮ di bagian kanan atas address bar browser Anda\n2. Pilih 'Install SplitBill' / 'Tambahkan ke Layar Utama'"
      );
    }
  };

  const handleDismissPwa = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    sessionStorage.setItem("pwa_dismissed", "true");
    setPwaHidden(true);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the open tray on outside click / Escape / route change
  useEffect(() => {
    if (!openTray) return;
    const onClickOutside = (e: MouseEvent) => {
      const inside = Object.values(trayRefs.current).some((el) => el?.contains(e.target as Node));
      if (!inside) {
        setTrayHover(null);
        setTrayPinned(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTrayHover(null);
        setTrayPinned(null);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openTray]);

  // Reset menus while rendering, not in an effect, so the stale open state
  // never paints (React's "adjust state when a prop changes" pattern).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setTrayHover(null);
    setTrayPinned(null);
    setMobileTray(null);
  }
  const [prevMenuOpen, setPrevMenuOpen] = useState(menuOpen);
  if (menuOpen !== prevMenuOpen) {
    setPrevMenuOpen(menuOpen);
    // Drawer opens with Fitur expanded; closing it collapses everything
    setMobileTray(menuOpen ? "fitur" : null);
  }

  useEffect(() => {
    if (trayCloseTimeout.current) clearTimeout(trayCloseTimeout.current);
  }, [pathname]);

  const handleTrayMouseEnter = (key: TrayKey) => {
    if (trayCloseTimeout.current) {
      clearTimeout(trayCloseTimeout.current);
      trayCloseTimeout.current = null;
    }
    setTrayHover(key);
  };

  const handleTrayMouseLeave = () => {
    if (trayCloseTimeout.current) clearTimeout(trayCloseTimeout.current);
    trayCloseTimeout.current = setTimeout(() => setTrayHover(null), 200);
  };

  const handleTrayClick = (key: TrayKey) => {
    setTrayPinned((v) => (v === key ? null : key));
  };

  const closeTray = () => {
    setTrayHover(null);
    setTrayPinned(null);
  };


  // Track exact header height to keep mobile drawer flush below it
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeaderHeight(el.offsetHeight));
    ro.observe(el);
    setHeaderHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      if (pathname === scrollPath) {
        const targetId = href.slice(1);
        const el = document.getElementById(targetId);
        if (el) {
          scrollBelowHeader(el);
        }
      } else {
        router.push(`${scrollPath}${href}`);
      }
      setMenuOpen(false);
    }
  };

  // Native shell provides its own header + PWA is irrelevant inside it.
  if (isNativeApp) return null;

  return (
    <>
      <header ref={headerRef}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 pt-safe",
          // Solid while the tray is open, so header + tray read as one surface
          openTray
            ? "bg-white"
            : scrolled
              ? "bg-white/90 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.03)]"
              : "bg-transparent"
        )}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 lg:h-16">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group shrink-0"
              aria-label="SplitBill Home"
            >
              <Image
                src="/img/split-bill-logo-basic.png"
                alt="SplitBill"
                width={130}
                height={36}
                className="h-7 lg:h-8 w-auto transition-all duration-300"
              />
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) =>
                TRAY_BY_HREF[link.href] ? (
                  <div
                    key={link.href}
                    ref={(el) => {
                      trayRefs.current[TRAY_BY_HREF[link.href]] = el;
                    }}
                    // Not `relative`: the tray positions against the fixed
                    // <header>, spanning its full width right below it
                    onMouseEnter={() => handleTrayMouseEnter(TRAY_BY_HREF[link.href])}
                    onMouseLeave={handleTrayMouseLeave}
                  >
                    <button
                      type="button"
                      onClick={() => handleTrayClick(TRAY_BY_HREF[link.href])}
                      aria-expanded={openTray === TRAY_BY_HREF[link.href]}
                      className={cn(
                        "flex items-center gap-1 px-4 py-2 rounded-sm text-sm font-semibold transition-all duration-200 cursor-pointer",
                        openTray === TRAY_BY_HREF[link.href]
                          ? "text-primary bg-slate-100"
                          : "text-slate-700 hover:text-primary hover:bg-slate-100"
                      )}
                    >
                      {link.label}
                      <ChevronDown
                        className={cn(
                          "w-3.5 h-3.5 transition-transform duration-200",
                          openTray === TRAY_BY_HREF[link.href] && "rotate-180"
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {openTray === TRAY_BY_HREF[link.href] && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.15, ease: "easeOut" }}
                          className="absolute inset-x-0 top-full bg-white border-t border-b border-slate-100 shadow-[0_24px_40px_-12px_rgba(15,23,42,0.12)] z-50"
                        >
                          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                            {TRAY_BY_HREF[link.href] === "caraPakai" ? (
                            /* Split Bill guide leads; the other guides fill a 2-col grid */
                            <div className="grid grid-cols-[1.25fr_1fr_1fr] gap-2">
                              {!trayFeatures && <TraySkeleton />}
                              {featuredGuide && (
                                <Link
                                  href={featuredGuide.href}
                                  onClick={closeTray}
                                  className="group row-span-2 flex flex-col justify-between gap-5 p-5 rounded-md bg-gradient-to-br from-primary/[0.07] to-sky-50 border border-primary/10 hover:border-primary/30 transition-colors duration-150"
                                >
                                  <div>
                                    <div className={`w-16 h-16 ${featuredGuide.bgLight} rounded-md flex items-center justify-center p-2.5 mb-4 shadow-sm shadow-primary/10`}>
                                      <Image
                                        src={featuredGuide.imageSrc}
                                        alt=""
                                        width={64}
                                        height={64}
                                        unoptimized={isUnoptimizableSrc(featuredGuide.imageSrc)}
                                        className="w-full h-full object-contain"
                                      />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-wider text-primary mb-1">Panduan</p>
                                    <p className="text-lg font-black text-slate-900 group-hover:text-primary transition-colors mb-1.5">
                                      Cara pakai {featuredGuide.title}
                                    </p>
                                    <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                      {featuredGuide.href === "/split-bill/cara-pakai"
                                        ? "Langkah demi langkah dari foto struk sampai tagihan terkirim ke teman."
                                        : "Panduan langkah demi langkah, lengkap dengan contoh."}
                                    </p>
                                  </div>
                                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                                    Baca panduan
                                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                                  </span>
                                </Link>
                              )}
                              {otherGuides.map((guide) => (
                                <Link
                                  key={guide.href}
                                  href={guide.href}
                                  onClick={closeTray}
                                  className="group flex items-start gap-3.5 p-3 rounded-md hover:bg-slate-50 transition-colors duration-150"
                                >
                                  <div className={`w-12 h-12 shrink-0 ${guide.bgLight} rounded-md flex items-center justify-center p-2`}>
                                    <Image
                                      src={guide.imageSrc}
                                      alt=""
                                      width={48}
                                      height={48}
                                      unoptimized={isUnoptimizableSrc(guide.imageSrc)}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 pt-0.5">
                                    <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors truncate">
                                      Cara pakai {guide.title}
                                    </p>
                                    {guide.description && (
                                      <p className="mt-1 text-xs font-medium text-slate-500 leading-relaxed line-clamp-3">
                                        {guide.description}
                                      </p>
                                    )}
                                  </div>
                                </Link>
                              ))}
                            </div>
                            ) : (
                            <>
                            {/* Split Bill leads as a tall card on the left; the rest
                                fill a 3-col grid, closed by the "all features" tile */}
                            <div className="grid grid-cols-[1.25fr_1fr_1fr_1fr] gap-2">
                              {!trayFeatures && <TraySkeleton />}
                              {featuredShortcut && (
                                <Link
                                  href={featuredShortcut.href}
                                  onClick={closeTray}
                                  className="group row-span-2 flex flex-col justify-between gap-5 p-5 rounded-md bg-gradient-to-br from-primary/[0.07] to-sky-50 border border-primary/10 hover:border-primary/30 transition-colors duration-150"
                                >
                                  <div>
                                    <div className={`w-16 h-16 ${featuredShortcut.bgLight} rounded-md flex items-center justify-center p-2.5 mb-4 shadow-sm shadow-primary/10`}>
                                      <Image
                                        src={featuredShortcut.imageSrc}
                                        alt=""
                                        width={64}
                                        height={64}
                                        unoptimized={isUnoptimizableSrc(featuredShortcut.imageSrc)}
                                        className="w-full h-full object-contain"
                                      />
                                    </div>
                                    <div className="flex items-center gap-2 mb-1.5">
                                      <p className="text-lg font-black text-slate-900 group-hover:text-primary transition-colors">
                                        {featuredShortcut.title}
                                      </p>
                                      {featuredShortcut.badge && <TrayBadge badge={featuredShortcut.badge} />}
                                    </div>
                                    {featuredShortcut.description && (
                                      <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                        {featuredShortcut.description}
                                      </p>
                                    )}
                                  </div>
                                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                                    Coba sekarang
                                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                                  </span>
                                </Link>
                              )}
                              {otherShortcuts.map((feat) => (
                                <Link
                                  key={feat.href}
                                  href={feat.href}
                                  onClick={closeTray}
                                  className="group flex items-start gap-3.5 p-3 rounded-md hover:bg-slate-50 transition-colors duration-150"
                                >
                                  <div className={`w-12 h-12 shrink-0 ${feat.bgLight} rounded-md flex items-center justify-center p-2`}>
                                    <Image
                                      src={feat.imageSrc}
                                      alt=""
                                      width={48}
                                      height={48}
                                      unoptimized={isUnoptimizableSrc(feat.imageSrc)}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 pt-0.5">
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors truncate">
                                        {feat.title}
                                      </p>
                                      {feat.badge && <TrayBadge badge={feat.badge} />}
                                    </div>
                                    {feat.description && (
                                      <p className="mt-1 text-xs font-medium text-slate-500 leading-relaxed line-clamp-3">
                                        {feat.description}
                                      </p>
                                    )}
                                  </div>
                                </Link>
                              ))}
                              {trayFeatures && (
                                <Link
                                  href="/all-feature"
                                  onClick={closeTray}
                                  className="group flex items-start gap-3.5 p-3 rounded-md hover:bg-slate-50 transition-colors duration-150"
                                >
                                  <div className="w-12 h-12 shrink-0 bg-violet-100/90 group-hover:bg-violet-200/90 rounded-md flex items-center justify-center transition-colors">
                                    <AllFeaturesMiniIcon hue="violet" className="w-7 h-7" />
                                  </div>
                                  <div className="min-w-0 pt-0.5">
                                    <p className="flex items-center gap-1 text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">
                                      Lihat semua fitur
                                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-slate-500 leading-relaxed line-clamp-3">
                                      Jelajahi semua alat patungan SplitBill dalam satu halaman.
                                    </p>
                                  </div>
                                </Link>
                              )}
                            </div>
                            </>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : link.href.startsWith("/") ? (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-sm text-sm font-semibold text-slate-700 hover:text-primary hover:bg-slate-100 transition-all duration-200 cursor-pointer"
                  >
                    {link.label}
                    {link.badge && (
                      <span className="text-[9px] font-black text-white bg-gradient-to-r from-amber-500 to-amber-600 px-1.5 py-0.5 rounded-full tracking-wider shadow-sm shadow-amber-500/30">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={pathname === scrollPath ? link.href : `${scrollPath}${link.href}`}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="px-4 py-2 rounded-sm text-sm font-semibold text-slate-700 hover:text-primary hover:bg-slate-100 transition-all duration-200 cursor-pointer"
                  >
                    {link.label}
                  </a>
                )
              )}
            </div>

            {/* Mobile/Desktop Auth + Hamburger Wrapper */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-4">
                <AuthCTA user={user} isLoggedIn={isInitialized && isAuthenticated} />

                {/* Desktop CTA (Mulai Gratis) */}
                <Link
                  href={ctaHref}
                  className="hidden lg:flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-white text-sm font-bold shadow-lg shadow-primary/30 hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <Zap className="w-3.5 h-3.5 fill-white" />
                  Mulai Gratis
                </Link>
              </div>

              {/* Mobile Hamburger */}
              <button
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 transition-all duration-200 cursor-pointer"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </nav>

        {/* Sticky Banner Encourage to Login or Install PWA */}
        <AnimatePresence>
          {/* Scenario 1: Not Authenticated -> Encourage Login (Only on scroll) */}
          {scrolled && isInitialized && !isAuthenticated && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden bg-gradient-to-r from-primary/10 via-primary/5 to-white border-t border-slate-100 text-slate-700"
            >
              <Link href="/login" className="block w-full py-2 px-4 text-center hover:bg-slate-50/50 transition-colors">
                {/* Always one line: the message truncates, the CTA never wraps or shrinks */}
                <span className="text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 tracking-wide whitespace-nowrap">
                  <span className="min-w-0 truncate">
                    ⚡ <span className="sm:hidden">Login & simpan catatan patunganmu!</span><span className="hidden sm:inline">Yuk login biar split billmu tersimpan otomatis!</span>
                  </span>
                  <span className="shrink-0 font-black text-primary inline-flex items-center gap-1">
                    Masuk<span className="hidden sm:inline"> Sekarang</span> <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </span>
              </Link>
            </motion.div>
          )}

          {/* Scenario 2: Authenticated -> Encourage Install PWA (only once user starts scrolling) */}
          {scrolled && isAuthenticated && showPwaBanner && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden bg-gradient-to-r from-primary/10 via-primary/5 to-white border-t border-slate-100 text-slate-700"
            >
              <div className="w-full py-2 px-4 sm:px-8 flex items-center justify-between gap-3 max-w-7xl mx-auto whitespace-nowrap">
                <span className="min-w-0 truncate text-xs sm:text-sm font-medium tracking-wide">
                  📱 <span className="sm:hidden">Install SplitBill di Home Screen!</span><span className="hidden sm:inline">Install SplitBill App untuk akses lebih cepat langsung dari Home Screen!</span>
                </span>
                <div className="shrink-0 flex items-center gap-2">
                  <button
                    onClick={handlePwaInstall}
                    className="cursor-pointer font-black text-primary text-xs flex items-center gap-1 hover:underline"
                  >
                    ⚡ {isIOS ? "Cara Install" : "Install"}
                  </button>
                  <button
                    onClick={handleDismissPwa}
                    className="cursor-pointer text-slate-400 hover:text-slate-600 p-0.5"
                    aria-label="Tutup banner"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ top: headerHeight }}
            className="fixed left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-b border-slate-100 shadow-xl lg:hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col gap-1">
              {navLinks.map((link) =>
                TRAY_BY_HREF[link.href] ? (
                  <div key={link.href}>
                    <button
                      type="button"
                      onClick={() =>
                        setMobileTray((v) => (v === TRAY_BY_HREF[link.href] ? null : TRAY_BY_HREF[link.href]))
                      }
                      aria-expanded={mobileTray === TRAY_BY_HREF[link.href]}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-slate-700 hover:text-primary hover:bg-primary/5 transition-all duration-200 cursor-pointer"
                    >
                      {link.label}
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 transition-transform duration-200",
                          mobileTray === TRAY_BY_HREF[link.href] && "rotate-180"
                        )}
                      />
                    </button>
                    <AnimatePresence>
                      {mobileTray === TRAY_BY_HREF[link.href] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="grid grid-cols-2 gap-1 px-2 pb-2 pt-1">
                            {!trayFeatures && <FeatureShortcutsSkeleton />}
                            {(TRAY_BY_HREF[link.href] === "caraPakai"
                              ? guideShortcuts.map((g, i, all) => ({
                                  ...g,
                                  // Odd count: the last guide takes the full row, like the Fitur list
                                  wide: all.length % 2 === 1 && i === all.length - 1,
                                }))
                              : featureShortcuts
                            ).map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                className={cn(
                                  "flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-primary/5 transition-colors duration-150",
                                  item.wide && "col-span-2"
                                )}
                              >
                                <div className={`w-9 h-9 shrink-0 ${item.bgLight} rounded-md flex items-center justify-center p-1.5`}>
                                  <Image
                                    src={item.imageSrc}
                                    alt=""
                                    width={36}
                                    height={36}
                                    unoptimized={isUnoptimizableSrc(item.imageSrc)}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                                <span className="text-sm font-bold text-slate-700 truncate">{item.title}</span>
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : link.href.startsWith("/") ? (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-1.5 px-4 py-3 rounded-xl text-base font-semibold text-slate-700 hover:text-primary hover:bg-primary/5 transition-all duration-200 cursor-pointer"
                  >
                    {link.label}
                    {link.badge && (
                      <span className="text-[9px] font-black text-white bg-gradient-to-r from-amber-500 to-amber-600 px-1.5 py-0.5 rounded-full tracking-wider shadow-sm shadow-amber-500/30">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={pathname === scrollPath ? link.href : `${scrollPath}${link.href}`}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="px-4 py-3 rounded-xl text-base font-semibold text-slate-700 hover:text-primary hover:bg-primary/5 transition-all duration-200 cursor-pointer"
                  >
                    {link.label}
                  </a>
                )
              )}
              <div className="h-px bg-slate-100 my-2" />
              {isInitialized && isAuthenticated ? (
                <Link
                  href="/member"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-base font-semibold text-slate-600 hover:text-primary hover:bg-primary/5 transition-all duration-200"
                  onClick={() => setMenuOpen(false)}
                >
                  {/* Photo is clipped to a circle; the VIP badge sits outside the
                      clip so it isn't cut off by the avatar's overflow-hidden */}
                  <div className="relative w-6 h-6 shrink-0">
                    <div className={cn(
                      "w-full h-full rounded-full overflow-hidden bg-slate-100 border border-slate-200",
                      user?.subscriptionStatus === "active" && "border-amber-400"
                    )}>
                      <img
                        src={getAvatarUrl(user)}
                        alt="Avatar Profil"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {user?.subscriptionStatus === "active" && (
                      <div className="absolute -bottom-1 -right-1.5 w-3.5 h-3.5 bg-white rounded-full flex items-center justify-center shadow-xs border border-slate-100 z-10 p-[1px]">
                        <VipMiniIcon className="w-full h-full" title="VIP" />
                      </div>
                    )}
                  </div>
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="px-4 py-3 rounded-lg text-base font-semibold text-slate-600 hover:text-primary hover:bg-primary/5 transition-all duration-200"
                  onClick={() => setMenuOpen(false)}
                >
                  Masuk
                </Link>
              )}
              <Link
                href={ctaHref}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-white text-base font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all duration-200 mt-1"
                onClick={() => setMenuOpen(false)}
              >
                <Zap className="w-4 h-4 fill-white" />
                Mulai Gratis - Sekarang!
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay to close menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/20 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
