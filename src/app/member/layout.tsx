"use client";

import React, { useEffect, useState } from "react";
import { isNativeAppWebView } from "@/lib/utils";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ChatAgentFAB } from "@/components/splitbill/chat/ChatAgentFAB";
import { ChatRoom } from "@/components/splitbill/chat/ChatRoom";
import { MemberSidebarNav } from "@/components/member/MemberSidebarNav";
import { MemberPageSkeleton, MemberSidebarSkeleton } from "@/components/ui/PageSkeletons";
import { PwaInstallBanner } from "@/components/member/PwaInstallBanner";

interface MemberFrameProps {
  sidebar: React.ReactNode;
  /** Chat and install banner: only for someone who is signed in. */
  isReady?: boolean;
  children: React.ReactNode;
}

/** Header, sidebar and content column. Also drawn during the login check, with skeletons inside. */
function MemberFrame({ sidebar, isReady = false, children }: MemberFrameProps) {
  const [isNativeApp, setIsNativeApp] = useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsNativeApp(isNativeAppWebView());
  }, []);

  // Write measured heights straight to CSS variables instead of React state:
  // every consumer below (banner top offset, spacer, sidebar top/height)
  // reads the same live value with zero render-cycle lag, so they can never
  // desync from each other or from the animating PWA install banner.
  // Callback refs, not a mount effect: these wrappers come and go with
  // isNativeApp, and a one-shot effect could find them null and never observe.
  const observeHeight = React.useCallback(
    (cssVar: string) => (el: HTMLDivElement | null) => {
      if (!el) return;
      const observer = new ResizeObserver((entries) => {
        rootRef.current?.style.setProperty(cssVar, `${entries[0].contentRect.height}px`);
      });
      observer.observe(el);
      return () => observer.disconnect();
    },
    [],
  );
  const headerWrapperRef = React.useMemo(() => observeHeight("--member-header-h"), [observeHeight]);
  const bannerWrapperRef = React.useMemo(() => observeHeight("--member-banner-h"), [observeHeight]);

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-background flex flex-col items-center"
      style={{
        // Real height comes from the ResizeObserver below once mounted, but
        // that fires a tick after first paint — without a non-zero fallback
        // here the header (fixed, out of flow) briefly overlaps this
        // spacer's content during hydration.
        "--member-header-h": "calc(56px + env(safe-area-inset-top, 0px))",
        "--member-banner-h": "0px",
        // Height of Footer's in-flow spacer under the fixed bottom nav
        "--member-nav-h": isNativeApp ? "0px" : "calc(56px + var(--safe-bottom))",
      } as React.CSSProperties}
    >
      {!isNativeApp && (
        <>
          <div ref={headerWrapperRef} className="fixed top-0 left-0 right-0 z-50">
            <Header
              wide
              sticky={false}
              logoSrc="/img/split-bill-logo-white.png"
              homeHref="/member"
              containerClassName="max-w-[600px] lg:max-w-5xl px-4 sm:px-6 lg:px-8"
            />
          </div>

          <div
            ref={bannerWrapperRef}
            className="fixed left-0 right-0 z-40"
            style={{ top: "var(--member-header-h)" }}
          >
            {isReady && (
              <PwaInstallBanner containerClassName="max-w-[600px] lg:max-w-5xl px-4 sm:px-6 lg:px-8" />
            )}
          </div>

          {/* Spacer: header + banner are fixed (out of flow), push content down by their measured height */}
          <div
            style={{ height: "calc(var(--member-header-h) + var(--member-banner-h))" }}
          />
        </>
      )}

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pb-4 sm:pb-0 lg:px-8 flex lg:gap-8">
        {/* Desktop only; on smaller screens its links live in Footer, Home and the profile page */}
        <aside
          className="hidden lg:block w-72 shrink-0 sticky overflow-y-auto py-6"
          style={{
            top: "calc(var(--member-header-h) + var(--member-banner-h))",
            height: "calc(100vh - var(--member-header-h) - var(--member-banner-h))",
          }}
        >
          {sidebar}
        </aside>

        <main className="flex-1 min-w-0 w-full py-4 lg:py-6">
          <div className="w-full max-w-[600px] mx-auto">{children}</div>
        </main>
      </div>

      {!isNativeApp && <Footer />}

      {isReady && (
        <>
          <ChatAgentFAB bottomClass="bottom-24 lg:bottom-6" />
          <ChatRoom />
        </>
      )}
    </div>
  );
}

export default function MemberV2Layout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute
      fallback={
        <MemberFrame sidebar={<MemberSidebarSkeleton />}>
          <MemberPageSkeleton />
        </MemberFrame>
      }
    >
      <MemberFrame sidebar={<MemberSidebarNav />} isReady>
        {children}
      </MemberFrame>
    </ProtectedRoute>
  );
}
