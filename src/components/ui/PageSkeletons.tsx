"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { SplitBillRowSkeleton } from "@/components/splitbill/SplitBillListCard";
import { MyLevelCardSkeleton } from "@/components/profile/MyLevelCard";
import { BillSummarySkeleton } from "@/components/splitbill/BillSummarySkeleton";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import {
  FLAT_BACKDROP,
  FLAT_GAP,
  FlatSectionsProvider,
  MEMBER_PANEL_BLEED,
  SectionCard,
} from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";

/**
 * Stand-ins for whole pages, for while the login check runs or the page reads
 * its URL. Lists and details that load data have their own, closer skeletons.
 */

const Block = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse rounded-full bg-slate-200/80 motion-reduce:animate-none", className)} />
);

/** A line of text: as tall as the real line, with a thinner bar in the middle. */
const Line = ({ className, bar }: { className: string; bar: string }) => (
  <div className={cn("flex items-center", className)}>
    <Block className={bar} />
  </div>
);

/** SectionHeader and a list. */
const ListSection = ({ rows }: { rows: number }) => (
  <SectionCard className="overflow-hidden">
    <Line className="h-[52px] px-4 pb-1 pt-4" bar="h-4 w-36" />
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }, (_, i) => (
        <SplitBillRowSkeleton key={i} />
      ))}
    </div>
  </SectionCard>
);

/** Picture, title, one line and the main button. */
const IntroContent = ({ iconClassName }: { iconClassName: string }) => (
  <>
    <div className="flex items-center gap-3">
      <Block className={cn("shrink-0", iconClassName)} />
      <div className="flex-1">
        <Line className="h-6" bar="h-4 w-40 max-w-full" />
        <Line className="h-4" bar="h-3 w-56 max-w-full" />
      </div>
    </div>
    <Block className="h-12 w-full rounded-sm" />
  </>
);

/** Label and value rows under a title. */
const RowsSection = ({ rows }: { rows: number }) => (
  <SectionCard className="space-y-3 p-4">
    <Block className="h-4 w-36" />
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex justify-between py-1">
        <Block className="h-3 w-24" />
        <Block className="h-3 w-28" />
      </div>
    ))}
  </SectionCard>
);

interface PanelFrameProps {
  /** Pages with "Kembali" on top; the others touch the header on phones. */
  backHref?: string;
  className?: string;
  children: React.ReactNode;
}

const PanelFrame = ({ backHref, className, children }: PanelFrameProps) => (
  <div
    className={cn("space-y-3", MEMBER_PANEL_BLEED, !backHref && "max-sm:pt-0", className)}
    aria-busy="true"
    aria-label="Memuat halaman"
  >
    {/* The real button, so it stays where it is once the page is there */}
    {backHref && <PanelBackButton fallbackHref={backHref} />}
    <FlatSectionsProvider>
      <div className={cn("space-y-4", FLAT_GAP)}>{children}</div>
    </FlatSectionsProvider>
  </div>
);

/** Split bill, split later and invoice: a way to start one, then the latest ones. */
const LandingSkeleton = ({ iconClassName = "h-16 w-16" }: { iconClassName?: string }) => (
  <PanelFrame>
    <SectionCard className="space-y-4 p-4">
      <IntroContent iconClassName={iconClassName} />
    </SectionCard>
    <ListSection rows={3} />
  </PanelFrame>
);

/** Aktivitas: tabs and filter, then the list. */
const HistorySkeleton = () => (
  <PanelFrame>
    <SectionCard className="flex items-center gap-2 p-3">
      <Block className="h-12 flex-1 rounded-sm" />
      <Block className="h-12 w-12 shrink-0 rounded-sm" />
    </SectionCard>
    <ListSection rows={4} />
  </PanelFrame>
);

/** An order, invoice or Split Later: what it is, its amount, then the details. */
const DetailSkeleton = ({ backHref }: { backHref: string }) => (
  <PanelFrame backHref={backHref}>
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <Block className="h-12 w-12 shrink-0 rounded-[8px]" />
        <div className="flex-1 space-y-2">
          <Block className="h-4 w-36" />
          <Block className="h-3 w-24" />
        </div>
      </div>
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <Block className="h-3 w-28" />
        <Block className="h-8 w-40" />
      </div>
    </SectionCard>
    <RowsSection rows={3} />
    <RowsSection rows={4} />
  </PanelFrame>
);

const ProfileSkeleton = () => (
  <PanelFrame className="max-sm:pt-3">
    <MyLevelCardSkeleton className="!mt-0 max-sm:!mt-1" />
    <SectionCard className="space-y-3 p-4">
      <div className="flex items-center gap-3">
        <Block className="h-11 w-11 shrink-0" />
        <div className="flex-1">
          <Line className="h-7" bar="h-4 w-36" />
          <Line className="h-5" bar="h-3 w-48 max-w-full" />
        </div>
      </div>
      <Block className="h-[60px] w-full rounded-sm bg-slate-100" />
    </SectionCard>
    <ListSection rows={3} />
  </PanelFrame>
);

/** The blue hero of LevelDetailPanel, which touches the header. */
const LevelSkeleton = () => (
  <PanelFrame>
    <div className="bg-primary px-4 pt-3 max-sm:-mx-4 sm:rounded-md sm:px-6 sm:pt-4">
      <PanelBackButton fallbackHref="/member/profile" iconOnly />
      <div className="flex min-h-40 items-center gap-6 pl-3 sm:min-h-36">
        <Block className="h-28 w-28 shrink-0 bg-white/50" />
        <div className="flex-1 space-y-2.5">
          <Block className="h-3 w-24 bg-white/50" />
          <Block className="h-5 w-36 max-w-full bg-white/50" />
          <Block className="h-3 w-full bg-white/50" />
        </div>
      </div>
    </div>
    <SectionCard className="flex justify-around p-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col items-center gap-2 py-2.5">
          <Block className="h-12 w-12" />
          <Block className="h-3 w-12" />
        </div>
      ))}
    </SectionCard>
    <RowsSection rows={3} />
  </PanelFrame>
);

/** WalletStack: no sections, a title and a card on the page itself. */
const WalletSkeleton = () => (
  <div className="space-y-5 pb-6" aria-busy="true" aria-label="Memuat dompet">
    <div className="space-y-1 px-1">
      <Line className="h-7" bar="h-4 w-32" />
      <Line className="h-5" bar="h-3 w-40" />
    </div>
    <Block className="mx-auto aspect-[1.586] w-full max-w-[400px] rounded-xl" />
  </div>
);

/** Shaped like the summary that's about to land. */
export const SplitBillDetailSkeleton = () => (
  <div className={cn("mx-auto w-full max-w-[600px] space-y-4 max-sm:space-y-3", MEMBER_PANEL_BLEED)}>
    <p className="sr-only" role="status">
      Memuat detail split bill
    </p>
    <PanelBackButton fallbackHref="/member/history?tab=split-bill" />
    <div className="pt-3 max-sm:pt-0">
      <FlatSectionsProvider>
        <BillSummarySkeleton />
      </FlatSectionsProvider>
    </div>
  </div>
);

/** Member home: greeting, summary strip, main card and menu, like HomeHero and NavigationMenu. */
const HomeSkeleton = () => (
  <div className={cn(MEMBER_PANEL_BLEED, "max-sm:pt-0")} aria-busy="true" aria-label="Memuat halaman">
    <div className="relative">
      <div className="pointer-events-none absolute -inset-x-4 top-0 h-64 bg-gradient-to-b from-primary via-primary/80 to-transparent sm:hidden" />
      <div className="relative">
        <div className="space-y-0.5 px-1 pb-4 pt-4 sm:pt-0">
          <Line className="h-8" bar="h-6 w-40 max-sm:bg-white/50" />
          <Line className="h-5" bar="h-3.5 w-52 max-sm:bg-white/50" />
        </div>
        <div className="mb-3 grid grid-cols-3 divide-x divide-slate-100 rounded-sm bg-white sm:mb-4 sm:border sm:border-border">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col items-center px-2 py-3">
              <Line className="h-5" bar="h-3.5 w-12" />
              <Line className="h-4" bar="h-2.5 w-14" />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-sm border border-border bg-white p-4">
          <IntroContent iconClassName="h-16 w-16" />
        </div>
      </div>
    </div>

    <FlatSectionsProvider>
      <div className={cn("mt-4 space-y-4 max-sm:mt-3", FLAT_GAP)}>
        <SectionCard className="p-4">
          <div className="grid grid-cols-4 gap-1 sm:grid-cols-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={cn("flex flex-col items-center gap-2 py-1", i > 3 && "hidden sm:flex")}>
                <Block className="h-16 w-16 rounded-md" />
                <Line className="h-4" bar="h-3 w-12" />
              </div>
            ))}
          </div>
        </SectionCard>
        <ListSection rows={2} />
      </div>
    </FlatSectionsProvider>
  </div>
);

/**
 * The page inside the member layout, during the login check. Each one starts at
 * the same height as its page, so nothing moves when the content lands.
 */
export const MemberPageSkeleton = () => {
  const pathname = usePathname();

  if (pathname.startsWith("/member/history/split-bill/")) return <SplitBillDetailSkeleton />;
  if (pathname.startsWith("/member/history/invoice/")) return <DetailSkeleton backHref="/member/history?tab=invoice" />;
  if (pathname.startsWith("/member/orders/")) return <DetailSkeleton backHref="/member/orders" />;
  if (pathname.startsWith("/member/split-later/")) return <DetailSkeleton backHref="/member/split-later" />;

  switch (pathname) {
    case "/member":
      return <HomeSkeleton />;
    case "/member/split-later":
      return <LandingSkeleton iconClassName="h-12 w-12" />;
    case "/member/history":
      return <HistorySkeleton />;
    case "/member/profile":
      return <ProfileSkeleton />;
    case "/member/level":
      return <LevelSkeleton />;
    case "/member/wallet":
      return <WalletSkeleton />;
    case "/member/orders":
      return (
        <PanelFrame backHref="/member/profile">
          <ListSection rows={3} />
        </PanelFrame>
      );
    case "/member/membership":
      return (
        <PanelFrame backHref="/member/profile">
          <SectionCard className="space-y-4 p-4">
            <IntroContent iconClassName="h-12 w-12" />
          </SectionCard>
          <RowsSection rows={4} />
        </PanelFrame>
      );
    default:
      return <LandingSkeleton />;
  }
};

/** Same boxes as SidebarProfileCard and MemberSidebarNav. */
export const MemberSidebarSkeleton = () => (
  <div className="flex w-full flex-col gap-3" aria-hidden>
    <div className="space-y-3 rounded-sm border border-slate-200/80 bg-white p-4">
      <div className="flex items-center gap-3">
        <Block className="h-11 w-11 shrink-0" />
        <div className="flex-1 space-y-2">
          <Block className="h-3.5 w-28" />
          <Block className="h-3 w-36" />
        </div>
      </div>
      <Block className="h-12 w-full rounded-sm bg-slate-100" />
    </div>
    <div className="rounded-sm border border-slate-200/80 bg-white p-2">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex h-11 items-center gap-3 px-3">
          <Block className="h-6 w-6 shrink-0 rounded-[8px]" />
          <Block className="h-3.5 w-24" />
        </div>
      ))}
    </div>
  </div>
);

interface FlowPageSkeletonProps {
  title: string;
  /** Leave out the step bar and the sticky button, for a page without steps. */
  plain?: boolean;
}

/** Pages outside the member layout: header, step bar, a section and the sticky button. */
export const FlowPageSkeleton = ({ title, plain = false }: FlowPageSkeletonProps) => (
  <div className="relative flex min-h-screen flex-col items-center bg-background" aria-busy="true">
    <Header title={title} showBackButton className={plain ? undefined : "rounded-b-none shadow-none"} />
    <div className={cn("relative flex w-full max-w-[600px] flex-1 flex-col", FLAT_BACKDROP)}>
      {!plain && (
        <div className="flex justify-center bg-primary/5 px-2 py-2 max-sm:border-b max-sm:border-slate-200/70 max-sm:bg-white">
          <div className="flex h-6 items-center">
            <Block className="h-3 w-24" />
          </div>
        </div>
      )}
      <main className="w-full px-4 pb-8 pt-4 max-sm:pt-0">
        <FlatSectionsProvider>
          <SectionCard className="space-y-5 p-4">
            <div className="space-y-2">
              <Block className="h-4 w-44" />
              <Block className="h-3 w-64 max-w-full" />
            </div>
            {plain ? (
              <Block className="h-56 w-full rounded-sm" />
            ) : (
              [0, 1, 2].map((i) => <Block key={i} className="h-12 w-full rounded-sm" />)
            )}
          </SectionCard>
        </FlatSectionsProvider>
      </main>
    </div>
    {!plain && (
      <div className="sticky bottom-0 z-50 mt-auto w-full max-w-[600px] bg-background px-4 pb-4 pb-safe max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white max-sm:pt-3">
        <Block className="h-14 w-full rounded-sm" />
      </div>
    )}
  </div>
);

/** The buttons inside AuthLayout. */
export const AuthFormSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Memuat form">
    <Block className="h-12 w-full rounded-sm" />
    <Block className="mx-auto h-3 w-16" />
    <Block className="h-12 w-full rounded-sm" />
  </div>
);
