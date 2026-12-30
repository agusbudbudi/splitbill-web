"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { SectionCard } from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";

interface MenuItem {
  label: string;
  image: string;
  href: string;
  badge?: string;
  /** Phones fit four; the rest is behind "Lainnya". */
  className?: string;
}

const MENU_ITEMS: MenuItem[] = [
  { label: "Split bill", image: "/img/menu-split-bill.png", href: "/member/split-bill" },
  { label: "Split later", image: "/img/menu-split-later.png", href: "/member/split-later", badge: "Baru" },
  { label: "Shared goals", image: "/img/menu-shared-goal.png", href: "/shared-goals" },
  { label: "Invoice", image: "/img/menu-invoice.png", href: "/member/invoice", className: "hidden sm:flex" },
  { label: "Wallet", image: "/img/menu-wallet.png", href: "/member/wallet", className: "hidden sm:flex" },
  { label: "Lainnya", image: "/img/menu-others.png", href: "/all-feature" },
];

export const NavigationMenu = () => (
  <SectionCard className="p-4">
    <h2 className="sr-only">Menu fitur</h2>
    <nav aria-label="Menu fitur" className="grid grid-cols-4 gap-1 sm:grid-cols-6">
      {MENU_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex flex-col items-center gap-2 rounded-sm py-1 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none",
            item.className,
          )}
        >
          <span className="relative flex h-16 w-16 items-center justify-center rounded-md bg-slate-50">
            <Image
              src={item.image}
              alt=""
              width={96}
              height={96}
              loading="eager"
              className="h-12 w-12 object-contain"
            />
            {item.badge && (
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold leading-tight text-violet-700 ring-2 ring-white">
                {item.badge}
              </span>
            )}
          </span>
          <span className="text-center text-xs font-semibold text-foreground">{item.label}</span>
        </Link>
      ))}
    </nav>
  </SectionCard>
);
