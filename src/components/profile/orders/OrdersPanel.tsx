"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { LIST_ROW_LINK_CLASS, LIST_ROW_TILE_CLASS, SplitBillRowSkeleton } from "@/components/splitbill/SplitBillListCard";
import { Button } from "@/components/ui/Button";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { getOrders } from "@/lib/api/subscription";
import type { Order } from "@/lib/types/subscription";
import { cn, formatToIDR } from "@/lib/utils";
import { getOrderName, getOrderTotal, OrderIcon, OrderStatusBadge } from "./orderDisplay";

const LIST_CLASS = "divide-y divide-slate-100";

const formatShortDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    : "";

const OrderRow = ({ order }: { order: Order }) => (
  <Link href={`/member/orders/${order.orderId}`} className={LIST_ROW_LINK_CLASS}>
    <span className={LIST_ROW_TILE_CLASS}>
      <OrderIcon type={order.type} className="h-7 w-7" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-bold text-foreground">{getOrderName(order)}</span>
      <span className="mt-0.5 block">
        <OrderStatusBadge status={order.status} />
      </span>
    </span>
    <span className="shrink-0 text-right">
      {/* Muted when nothing was or will be paid */}
      <span
        className={cn(
          "block text-sm font-bold tabular-nums",
          order.status === "paid" || order.status === "pending" ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {formatToIDR(getOrderTotal(order))}
      </span>
      <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{formatShortDate(order.createdAt)}</span>
    </span>
    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
  </Link>
);

export function OrdersPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  /** Bumped by "Coba lagi" to load again. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    getOrders()
      .then((data) => {
        if (ignore) return;
        setOrders(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Failed to load orders:", error);
        if (!ignore) setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  };

  const renderList = () => {
    if (status === "loading") {
      return (
        <div className={LIST_CLASS} aria-busy="true" aria-label="Memuat pesanan">
          {[0, 1, 2].map((i) => (
            <SplitBillRowSkeleton key={i} />
          ))}
        </div>
      );
    }

    if (status === "error") {
      return (
        <SectionMessage
          illustration={<BillNotFoundSpot className="h-24 w-24" />}
          title="Gagal memuat pesanan"
          description="Cek koneksi internet kamu, lalu coba lagi."
          action={
            <Button variant="outline" onClick={retry} className="border-slate-200 text-primary shadow-none">
              Coba lagi
            </Button>
          }
        />
      );
    }

    if (orders.length === 0) {
      return (
        <SectionMessage
          illustration={<EmptyReceiptSpot className="h-24 w-24" />}
          title="Belum ada pesanan"
          description="Paket VIP yang kamu beli bakal muncul di sini."
          action={
            <Button asChild variant="outline" className="border-slate-200 text-primary shadow-none">
              <Link href="/subscription">Lihat paket VIP</Link>
            </Button>
          }
        />
      );
    }

    return (
      <div className={LIST_CLASS}>
        {orders.map((order) => (
          <OrderRow key={order.orderId} order={order} />
        ))}
      </div>
    );
  };

  return (
    <div className={cn("space-y-3", MEMBER_PANEL_BLEED)}>
      <PanelBackButton fallbackHref="/member/profile" />

      <FlatSectionsProvider>
        <div className={cn("space-y-4", FLAT_GAP)}>
          <SectionCard className="overflow-hidden">
            <div className="flex h-[52px] items-center justify-between gap-3 px-4 pb-1 pt-4">
              <h1 className="text-base font-bold text-foreground">Pesanan saya</h1>
              {status === "ready" && orders.length > 0 && (
                <span className="shrink-0 text-xs font-semibold text-muted-foreground">{orders.length} pesanan</span>
              )}
            </div>
            {renderList()}
          </SectionCard>
        </div>
      </FlatSectionsProvider>
    </div>
  );
}
