"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, Plus, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { CopyMiniIcon, ShareMiniIcon, TrashMiniIcon, WalletMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { useWalletStore, type PaymentMethod } from "@/store/useWalletStore";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import { trackWallet } from "@/lib/gtag";
import { AddPaymentMethodBottomSheet } from "./AddPaymentMethodBottomSheet";
import { ProviderLogo } from "./ProviderPickerGrid";
import { groupDigits } from "./WalletIdentity";

/** ISO/IEC 7810 ID-1 (bank card) ratio, 85.60 x 53.98 mm. */
const CARD_RATIO = 85.6 / 53.98;
/** How much of each stacked card stays visible. */
const STRIP_H = 60;
/**
 * Pull the next card up so only STRIP_H of this one shows. Percentage margins
 * resolve against the container width, and card height = width / CARD_RATIO,
 * so this tracks the real card height at any screen size.
 */
const STACK_OVERLAP = `calc(${STRIP_H}px - ${(100 / CARD_RATIO).toFixed(3)}%)`;

/**
 * Soft grain for the card surface: SVG fractal noise as a data URI, so no
 * extra request and no filter id shared across cards.
 */
const CARD_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Perceived brightness of a #rrggbb color, 0–1. Light brands get dark text. */
function isLightColor(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

const numberOf = (m: PaymentMethod) => (m.type === "bank" ? m.accountNumber : m.phoneNumber) ?? "";

function shareText(methods: PaymentMethod[]): string {
  const body = methods
    .map((m) => `${m.type === "bank" ? "Bank" : "E-wallet"} ${m.providerName}\n${numberOf(m)}\na.n. ${m.accountName}`)
    .join("\n\n");
  return `Rekening buat transfer:\n\n${body}\n\nDibagikan via SplitBill`;
}

async function share(methods: PaymentMethod[], scope: string) {
  const text = shareText(methods);
  trackWallet.shareAccount(scope, methods.length);
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (err) {
      // User closed the share sheet: nothing to do
      if ((err as Error)?.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast.success(methods.length > 1 ? "Semua rekening disalin" : "Info rekening disalin");
  } catch {
    toast.error("Gagal menyalin, coba lagi");
  }
}

/** One physical-looking card in brand color. Only the top strip shows while stacked. */
function WalletCard({ method, expanded }: { method: PaymentMethod; expanded: boolean }) {
  const isBank = method.type === "bank";
  const info = getProviderLogoInfo(method.providerName, isBank ? "bank" : "ewallet");
  const light = isLightColor(info.color);
  const number = numberOf(method);
  const showName = !info.slug || !!info.square;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl p-4",
        // Glass edge: thin light rim + top highlight, soft shadow cast upward onto the card above
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_0_0_1px_rgba(255,255,255,0.18),0_-6px_16px_-8px_rgba(15,23,42,0.3)]",
        light ? "text-slate-900" : "text-white",
      )}
      style={{
        aspectRatio: CARD_RATIO,
        // Opaque: shading comes from a white/black overlay, not alpha, so the
        // card underneath never shows through
        background: `linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.16) 100%), ${info.color}`,
      }}
    >
      {/* Glass: frosted glow top-right, diagonal light streak, faint frost along the top */}
      <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-white/25 blur-2xl" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.16) 48%, rgba(255,255,255,0.04) 56%, transparent 64%)" }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/12 to-transparent" />
      {/* Soft grain texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-overlay"
        style={{ backgroundImage: CARD_GRAIN, backgroundSize: "160px 160px" }}
      />

      {/* Top strip: what stays visible in the stack */}
      <div className="relative flex h-7 items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2">
          <span className={cn("flex h-7 shrink-0 items-center", showName ? "w-7" : "w-20")}>
            <ProviderLogo
              entry={{ value: method.providerName, info }}
              className={cn("w-full h-full [&_svg]:!mx-0", light ? "brightness-0" : "brightness-0 invert")}
            />
          </span>
          {showName && <span className="truncate text-sm font-bold">{method.providerName}</span>}
        </span>
        <span className="shrink-0 text-xs font-bold tabular-nums opacity-80">
          {expanded ? (isBank ? "BANK" : "E-WALLET") : `•• ${number.slice(-4)}`}
        </span>
      </div>

      {/* Watermark: the brand logo, large and faded, vertically centered and
          cropped at the right edge */}
      <div className="pointer-events-none absolute -right-[12%] top-1/2 h-[70%] w-[80%] -translate-y-1/2 opacity-10" aria-hidden>
        <ProviderLogo
          entry={{ value: "", info }}
          className={cn("w-full h-full", light ? "brightness-0" : "brightness-0 invert")}
        />
      </div>

      {/* Face: full number only when the card is open */}
      <div className="absolute inset-x-4 bottom-4">
        <p className="font-mono text-xl font-bold tracking-wider tabular-nums">
          {expanded ? groupDigits(number) : `•••• •••• ${number.slice(-4)}`}
        </p>
        <p className="mt-1 truncate text-xs font-semibold uppercase tracking-widest opacity-80">
          {method.accountName}
        </p>
      </div>
    </div>
  );
}

export function WalletStack({ initialOpenId }: { initialOpenId?: string | null }) {
  const { paymentMethods, removePaymentMethod } = useWalletStore();
  const [selectedId, setSelectedId] = useState<string | null>(initialOpenId ?? null);
  // A stale id (e.g. ?open= for a wallet deleted since) simply means nothing is open
  const openId = paymentMethods.some((m) => m.id === selectedId) ? selectedId : null;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** Toggle a card and drop ?open= from the URL, so refresh/back don't reopen the deep-linked card. */
  const setOpenId = (id: string | null) => {
    setSelectedId(id);
    if (searchParams.has("open")) router.replace(pathname, { scroll: false });
  };
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PaymentMethod | null>(null);
  const openRef = useRef<HTMLDivElement>(null);

  // Deep link (?open=<id>, e.g. from the profile page): bring that card into view once
  useEffect(() => {
    if (!initialOpenId) return;
    const t = setTimeout(() => openRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
    return () => clearTimeout(t);
  }, [initialOpenId]);

  const bankCount = paymentMethods.filter((m) => m.type === "bank").length;
  const ewalletCount = paymentMethods.length - bankCount;

  const copy = async (m: PaymentMethod) => {
    try {
      await navigator.clipboard.writeText(numberOf(m));
      trackWallet.copyAccount(m.providerName);
      toast.success(m.type === "bank" ? "Nomor rekening disalin" : "Nomor HP disalin");
    } catch {
      toast.error("Gagal menyalin, coba lagi");
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    removePaymentMethod(pendingDelete.id);
    trackWallet.removeMethod(pendingDelete.type);
    toast.success(`${pendingDelete.providerName} dihapus`);
    if (openId === pendingDelete.id) setOpenId(null);
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold tracking-tight text-foreground">Dompet saya</h1>
          <p className="text-sm font-medium text-muted-foreground">
            {paymentMethods.length > 0
              ? `${bankCount} bank · ${ewalletCount} e-wallet`
              : "Simpan rekening sekali, bagikan kapan aja"}
          </p>
        </div>
        {paymentMethods.length > 0 && (
          <Button
            size="sm"
            onClick={() => {
              trackWallet.addMethodInitiate();
              setIsAddOpen(true);
            }}
            className="h-9 shrink-0 gap-1 px-3 text-xs font-bold"
          >
            <Plus className="h-4 w-4" /> Tambah
          </Button>
        )}
      </div>

      {paymentMethods.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-primary/20 bg-white px-6 py-10 text-center">
          <WalletMiniIcon className="mb-1 h-14 w-14" hue="blue" />
          <p className="text-base font-bold text-foreground">Belum ada dompet</p>
          <p className="max-w-[260px] text-xs text-muted-foreground">
            Tambah rekening atau e-wallet biar teman gampang transfer ke kamu.
          </p>
          <Button
            onClick={() => {
              trackWallet.addMethodInitiate();
              setIsAddOpen(true);
            }}
            className="mt-3 h-11 gap-1.5 px-6 font-bold"
          >
            <Plus className="h-5 w-5" /> Tambah dompet
          </Button>
        </div>
      ) : (
        // Real-card size cap: past ~400px a bank card looks oversized on desktop
        <div className="mx-auto w-full max-w-[400px] space-y-5">
          {/* The stack: each card overlaps the previous one, leaving its top strip visible */}
          <div className="relative">
            {paymentMethods.map((m, i) => {
              const expanded = openId === m.id;
              const afterOpen = i > 0 && paymentMethods[i - 1].id === openId;
              return (
                <motion.div
                  key={m.id}
                  layout
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  ref={expanded ? openRef : undefined}
                  className="relative"
                  style={{
                    zIndex: i + 1,
                    marginTop: i === 0 ? 0 : afterOpen ? 12 : STACK_OVERLAP,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(expanded ? null : m.id)}
                    aria-expanded={expanded}
                    aria-label={`${m.providerName} a.n. ${m.accountName}`}
                    className="block w-full text-left transition-transform active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded-md"
                  >
                    <WalletCard method={m} expanded={expanded} />
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-3 gap-2 pt-3">
                          <Button variant="outline" onClick={() => copy(m)} className="h-11 gap-1.5 px-2 [&_svg]:shrink-0 border-slate-200 text-sm font-bold">
                            <CopyMiniIcon className="h-5 w-5" hue="blue" /> Salin
                          </Button>
                          <Button variant="outline" onClick={() => share([m], m.providerName)} className="h-11 gap-1.5 px-2 [&_svg]:shrink-0 border-slate-200 text-sm font-bold">
                            <ShareMiniIcon className="h-5 w-5" hue="green" /> Bagikan
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setPendingDelete(m)}
                            className="h-11 gap-1.5 px-2 [&_svg]:shrink-0 border-destructive/20 text-sm font-bold text-destructive hover:bg-destructive/5"
                          >
                            <TrashMiniIcon className="h-5 w-5" hue="rose" /> Hapus
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {!openId && paymentMethods.length > 1 && (
            <p className="-mt-2 text-center text-xs text-muted-foreground">Tap kartu buat lihat nomor dan aksinya</p>
          )}

          {paymentMethods.length > 1 && (
            <Button
              variant="outline"
              onClick={() => share(paymentMethods, "all_methods")}
              className="h-12 w-full gap-2 border-primary/30 text-sm font-bold text-primary"
            >
              <Share2 className="h-4 w-4" /> Bagikan semua rekening
            </Button>
          )}

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3" /> Tersimpan di perangkat kamu
          </p>
        </div>
      )}

      <AddPaymentMethodBottomSheet
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onMethodAdded={(id) => setOpenId(id)}
      />

      <ConfirmationModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Hapus dompet ini?"
        description={
          pendingDelete ? `${pendingDelete.providerName} a.n. ${pendingDelete.accountName} dihapus dari daftar dompet kamu.` : ""
        }
        icon={Trash2}
        confirmText="Hapus"
        cancelText="Batal"
        tone="danger"
      />
    </div>
  );
}
