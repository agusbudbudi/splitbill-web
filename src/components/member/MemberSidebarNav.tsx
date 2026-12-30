"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HelpMiniIcon,
  NavActivityMiniIcon,
  NavHomeMiniIcon,
  NavInvoiceMiniIcon,
  NavSplitBillMiniIcon,
  OrderMiniIcon,
  SplitLaterMiniIcon,
  WalletMiniIcon,
  type MiniIconProps,
} from "@/components/illustrations/icons/MiniIcons";
import { SidebarProfileCard } from "@/components/member/SidebarProfileCard";
import { getOrders } from "@/lib/api/subscription";
import { cn } from "@/lib/utils";
import { useWalletStore } from "@/store/useWalletStore";

type CountKey = "history" | "orders" | "wallet";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<MiniIconProps>;
  exact?: boolean;
  countKey?: CountKey;
  badge?: string;
}

const NAV_GROUPS: NavItem[][] = [
  [
    { label: "Home", href: "/member", icon: NavHomeMiniIcon, exact: true },
    { label: "Split bill", href: "/member/split-bill", icon: NavSplitBillMiniIcon },
    { label: "Split later", href: "/member/split-later", icon: SplitLaterMiniIcon, badge: "Baru" },
    { label: "Invoice", href: "/member/invoice", icon: NavInvoiceMiniIcon },
    { label: "Wallet", href: "/member/wallet", icon: WalletMiniIcon, countKey: "wallet" },
  ],
  [
    { label: "Aktivitas", href: "/member/history", icon: NavActivityMiniIcon, countKey: "history" },
    { label: "Pesanan saya", href: "/member/orders", icon: OrderMiniIcon, countKey: "orders" },
  ],
  [{ label: "Pusat bantuan", href: "/faq", icon: HelpMiniIcon }],
];

const isCurrent = (pathname: string, { href, exact }: NavItem) =>
  pathname === href || (!exact && pathname.startsWith(`${href}/`));

interface NavRowProps {
  item: NavItem;
  active: boolean;
  count: number;
}

const NavRow = ({ item, active, count }: NavRowProps) => {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 items-center gap-3 rounded-sm px-3 text-sm text-foreground transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
        active ? "bg-primary/10 font-bold" : "font-medium hover:bg-slate-50 active:bg-slate-100",
      )}
    >
      {/* Same rule as the bottom nav: only the current page is in color */}
      <Icon hue={active ? "blue" : "slate"} className="h-6 w-6" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold leading-tight text-violet-700">
          {item.badge}
        </span>
      )}
      {/* Totals, not unread items, so they stay quiet */}
      {count > 0 && <span className="text-xs font-medium text-muted-foreground tabular-nums">{count}</span>}
    </Link>
  );
};

/** Desktop sidebar of the member pages. On smaller screens these links live in Footer, Home and the profile page. */
export function MemberSidebarNav() {
  const pathname = usePathname();
  const { savedBills, paymentMethods, fetchBills } = useWalletStore();
  const [ordersCount, setOrdersCount] = useState(0);

  useEffect(() => {
    fetchBills().catch((err) => console.error("Error fetching bills:", err));
    getOrders()
      .then((orders) => {
        if (Array.isArray(orders)) setOrdersCount(orders.length);
      })
      .catch((err) => console.warn("Failed to fetch orders count:", err));
  }, [fetchBills]);

  const counts: Record<CountKey, number> = {
    // Only bills saved on the server
    history: savedBills.filter((b) => /^[0-9a-fA-F]{24}$/.test(b.id)).length,
    orders: ordersCount,
    wallet: paymentMethods.length,
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <SidebarProfileCard />

      <nav
        aria-label="Menu member"
        className="divide-y divide-slate-100 rounded-sm border border-slate-200/80 bg-white px-2"
      >
        {NAV_GROUPS.map((items) => (
          <ul key={items[0].href} className="space-y-0.5 py-2">
            {items.map((item) => (
              <li key={item.href}>
                <NavRow
                  item={item}
                  active={isCurrent(pathname, item)}
                  count={item.countKey ? counts[item.countKey] : 0}
                />
              </li>
            ))}
          </ul>
        ))}
      </nav>
    </div>
  );
}
