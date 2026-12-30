"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NavActivityMiniIcon,
  NavHomeMiniIcon,
  NavInvoiceMiniIcon,
  NavScanMiniIcon,
  NavSplitBillMiniIcon,
  type MiniIconProps,
} from "@/components/illustrations/icons/MiniIcons";
import { useReceiptCapture } from "@/hooks/useReceiptCapture";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";

const ITEM_CLASS =
  "group relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary";

/** Name of the icon, next to it on hover and keyboard focus. */
const Tooltip = ({ children }: { children: string }) => (
  <span className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-[8px] bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100">
    {children}
  </span>
);

interface RailLinkProps {
  href: string;
  label: string;
  icon: React.ComponentType<MiniIconProps>;
  active?: boolean;
}

const RailLink = ({ href, label, icon: Icon, active = false }: RailLinkProps) => (
  <Link
    href={href}
    aria-current={active ? "page" : undefined}
    className={cn(ITEM_CLASS, active && "bg-primary/10 hover:bg-primary/10")}
  >
    <Icon hue={active ? "blue" : "slate"} className="h-6 w-6" />
    <Tooltip>{label}</Tooltip>
  </Link>
);

/**
 * Desktop icon rail on pages outside /member (wizards, public details), which
 * have no MemberSidebarNav. Same items and order as the bottom nav on phones.
 */
export const MemberSidebar = () => {
  const pathname = usePathname();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const handleFileChange = useReceiptCapture();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1 rounded-full border border-slate-200/80 bg-white p-1.5 lg:flex"
    >
      <RailLink href={isAuthenticated ? "/member" : "/"} label="Home" icon={NavHomeMiniIcon} />
      <RailLink
        href={isAuthenticated ? "/member/split-bill" : "/split-bill"}
        label="Split bill"
        icon={NavSplitBillMiniIcon}
        active={pathname === "/split-bill" || pathname.startsWith("/split-bill/")}
      />
      <button type="button" onClick={() => fileInputRef.current?.click()} className={ITEM_CLASS}>
        <NavScanMiniIcon hue="violet" className="h-6 w-6" />
        <Tooltip>Scan struk</Tooltip>
      </button>
      <RailLink
        href={isAuthenticated ? "/member/invoice" : "/invoice"}
        label="Invoice"
        icon={NavInvoiceMiniIcon}
        active={pathname === "/invoice" || pathname.startsWith("/invoice/")}
      />
      <RailLink
        href={isAuthenticated ? "/member/history" : "/login"}
        label="Aktivitas"
        icon={NavActivityMiniIcon}
        active={pathname.startsWith("/history/")}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        tabIndex={-1}
        onChange={handleFileChange}
      />
    </nav>
  );
};
