"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Download, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import { CopyOrderId, PaymentBreakdown } from "@/components/profile/orders/OrderInfo";
import { getOrderName, getOrderTotal } from "@/components/profile/orders/orderDisplay";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { DynamicFinLogo } from "@/components/wallet/DynamicFinLogo";
import type { Order } from "@/lib/types/subscription";
import { cn, formatToIDR } from "@/lib/utils";

const STEPS = [
  "Simpan gambar QRIS di atas, atau scan langsung dari HP lain.",
  "Buka e-wallet atau m-banking, pilih menu Scan, lalu ambil gambar QRIS dari galeri.",
  "Cek nominalnya, lalu bayar.",
];

const formatTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = (seconds % 60).toString().padStart(2, "0");
  return hours > 0 ? `${hours}:${mins.toString().padStart(2, "0")}:${secs}` : `${mins}:${secs}`;
};

/** The image people save and pay from, rendered off screen. */
const QrisTicket = ({ order }: { order: Order }) => (
  <div aria-hidden className="fixed top-[-9999px] left-[-9999px]">
    <Card id="qris-ticket-hidden" className="p-6 bg-white rounded-[24px] border-none w-[320px] shadow-none relative overflow-hidden">
      <div className="flex flex-col items-center gap-5">

        <div className="flex flex-col items-center text-center space-y-1 w-full">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Pembayaran</p>
          <h3 className="text-3xl font-black text-slate-900 tracking-tight">{formatToIDR(getOrderTotal(order))}</h3>
        </div>

        <div className="relative bg-white p-2">
          {order.qrisData?.payment_number ? (
            <QRCodeSVG
              value={order.qrisData?.payment_number}
              size={200}
              level="M"
              includeMargin={false}
            />
          ) : order.qrisData?.image ? (
            <div className="relative w-[200px] aspect-square">
              <Image
                src={order.qrisData?.image || ""}
                alt="QRIS Payment"
                fill
                sizes="200px"
                className="object-contain"
                priority
              />
            </div>
          ) : (
            <div className="w-[200px] h-[200px] bg-muted flex items-center justify-center rounded-xl">
              <QrCode className="w-12 h-12 text-muted-foreground opacity-20" />
            </div>
          )}
        </div>

        <div className="flex flex-col items-center w-full">
          <div className="flex items-center justify-center mb-2 h-6 w-20">
            <DynamicFinLogo slug="qris" alt="QRIS" />
          </div>
          <p className="text-[11px] text-muted-foreground font-medium text-center">
            Scan untuk membayar pesanan ini
          </p>
        </div>

        <div className="w-full h-px border-t-2 border-dashed border-slate-100 my-1" />

        <div className="flex justify-between items-center w-full px-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ID Pesanan</p>
          <p className="font-mono text-xs font-bold text-slate-700">{order.orderId}</p>
        </div>
      </div>
    </Card>
  </div>
);

/** An order waiting for its QRIS payment. */
export function QrisPayment({ order, timeLeft }: { order: Order; timeLeft: number | null }) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!isSaved) return;
    const timer = setTimeout(() => setIsSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [isSaved]);

  const saveQris = async () => {
    setIsSaving(true);
    try {
      const element = document.getElementById("qris-ticket-hidden");
      if (!element) throw new Error("Ticket element not found");
      const image = await toPng(element, { pixelRatio: 3, backgroundColor: "#ffffff" });
      const a = document.createElement("a");
      a.href = image;
      a.download = `QRIS-${order.orderId}.png`;
      a.click();
      setIsSaved(true);
    } catch (err) {
      console.error("Failed to save QRIS:", err);
      if (order.qrisData?.image) window.open(order.qrisData.image, "_blank");
      else toast.error("Gagal menyimpan QRIS. Coba screenshot halaman ini.");
    } finally {
      setIsSaving(false);
    }
  };

  const qrValue = order.qrisData?.payment_number;
  const qrImage = order.qrisData?.image;
  const hasQr = Boolean(qrValue || qrImage);

  return (
    <FlatSectionsProvider>
      <div className={cn("space-y-3", FLAT_GAP)}>
        {/* Floats over the blue backdrop, so a Card, not a SectionCard */}
        <Card className="p-4 max-sm:!mb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xs font-normal text-muted-foreground">Total pembayaran</h1>
              <p className="text-3xl font-bold tracking-tight text-primary tabular-nums">
                {formatToIDR(getOrderTotal(order))}
              </p>
              <p className="truncate text-xs text-muted-foreground">{getOrderName(order)}</p>
            </div>
            {timeLeft !== null && (
              <div className="shrink-0 text-right">
                <p className="text-xs text-muted-foreground">Sisa waktu</p>
                <p
                  role="timer"
                  className={cn(
                    "text-base font-bold tabular-nums",
                    timeLeft < 60 ? "text-destructive" : "text-foreground",
                  )}
                >
                  {formatTime(timeLeft)}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col items-center border-t border-slate-100 pt-4">
            <div className="mb-3 flex h-6 w-20 items-center justify-center">
              <DynamicFinLogo slug="qris" alt="QRIS" />
            </div>
            {/* Plain white around the code, or scanners can't read it */}
            <div className="relative aspect-square w-full max-w-[240px] bg-white">
              {qrValue ? (
                <QRCodeSVG
                  value={qrValue}
                  size={240}
                  level="M"
                  title="Kode QRIS untuk pembayaran"
                  className="h-full w-full"
                />
              ) : qrImage ? (
                <Image
                  src={qrImage}
                  alt="Kode QRIS untuk pembayaran"
                  fill
                  sizes="240px"
                  className="object-contain"
                  priority
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 rounded-sm bg-slate-100 px-6 text-center">
                  <QrCode className="h-10 w-10 text-slate-400" aria-hidden />
                  <p className="text-xs text-muted-foreground">Kode QRIS belum tersedia. Coba buka lagi sebentar lagi.</p>
                </div>
              )}
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">Bisa dari e-wallet atau m-banking apa aja</p>
          </div>

          {hasQr && (
            <Button
              onClick={saveQris}
              loading={isSaving}
              className={cn("mt-4 h-12 w-full gap-2 font-bold", isSaved && "bg-emerald-50 text-emerald-600")}
            >
              {!isSaving &&
                (isSaved ? <Check className="h-4 w-4" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />)}
              <span aria-live="polite">{isSaving ? "Menyimpan..." : isSaved ? "Tersimpan" : "Simpan QRIS"}</span>
            </Button>
          )}

          <p className="mt-3 rounded-sm bg-amber-100/70 px-3 py-2.5 text-xs text-amber-900">
            <span className="font-semibold">Menunggu pembayaran.</span>{" "}
            {timeLeft === 0 ? "Waktunya habis, statusnya lagi dicek." : "Status di sini berubah sendiri setelah kamu bayar."}
          </p>
        </Card>

        <SectionCard className="space-y-3 p-4">
          <h2 className="text-base font-bold text-foreground">Cara bayar</h2>
          <ol className="space-y-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm text-foreground">
                <span
                  aria-hidden
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary"
                >
                  {i + 1}
                </span>
                <span className="min-w-0">{step}</span>
              </li>
            ))}
          </ol>
        </SectionCard>

        <SectionCard className="space-y-3 p-4">
          <h2 className="text-base font-bold text-foreground">Rincian pembayaran</h2>
          <PaymentBreakdown order={order} />
          <div className="border-t border-slate-100 pt-3">
            <CopyOrderId orderId={order.orderId} />
          </div>
        </SectionCard>

        <SectionCard className="flex items-center gap-3 px-4 py-3">
          <Image src="/img/icon-privacy.png" alt="" width={28} height={28} className="h-7 w-7 shrink-0 object-contain" />
          <p className="min-w-0 text-xs text-muted-foreground">
            Pembayaran diproses oleh <span className="font-semibold text-foreground">Pakasir</span>.
          </p>
        </SectionCard>
      </div>

      <QrisTicket order={order} />
    </FlatSectionsProvider>
  );
}
