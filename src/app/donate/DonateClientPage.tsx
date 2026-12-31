"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toPng } from "html-to-image";
import { Check, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { HeartMiniIcon, StarMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { SectionNavRow } from "@/components/ui/SectionNavRow";
import { DynamicFinLogo } from "@/components/wallet/DynamicFinLogo";
import { EWALLET_LOGOS } from "@/lib/providerLogos";
import { cn, formatToIDR } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

const SAWERIA_URL = "https://saweria.co/ajusshi";
const DANA_QR_IMAGE = "/donate/dana-qr.JPG";
const TICKET_ID = "donate-qr-ticket";

const TIERS: { id: string; name: string; amount: number | null; emoji: string; description: string }[] = [
  { id: "kopi", name: "Kopi", amount: 15_000, emoji: "☕", description: "Teman begadang developer" },
  { id: "pizza", name: "Pizza", amount: 50_000, emoji: "🍕", description: "Tenaga buat fitur baru" },
  { id: "server", name: "Server", amount: 150_000, emoji: "🚀", description: "Bantu bayar server" },
  { id: "bebas", name: "Seikhlasnya", amount: null, emoji: "💖", description: "Berapa pun berarti" },
];

/**
 * DANA's own screenshot, cropped to the code itself: it takes up less than half
 * of the picture, and the numbers below are its place in the 686×816 original.
 */
function DanaQr({ className }: { className?: string }) {
  return (
    <div className={cn("relative aspect-square overflow-hidden bg-white", className)}>
      {/* Plain img: html-to-image has to copy it into the saved picture */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={DANA_QR_IMAGE}
        alt="Kode QR DANA untuk donasi"
        className="absolute h-auto max-w-none"
        style={{ width: "197.13%", left: "-48.85%", top: "-60.34%" }}
      />
    </div>
  );
}

export default function DonateClientPage() {
  const [tier, setTier] = useState(TIERS[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!isSaved) return;
    const timer = setTimeout(() => setIsSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [isSaved]);

  const amountLabel = tier.amount ? formatToIDR(tier.amount) : "Seikhlasnya";

  const steps = [
    "Simpan gambar QR, atau scan langsung dari HP lain.",
    "Buka aplikasi DANA, pilih Pindai, lalu ambil gambarnya dari galeri.",
    tier.amount ? `Isi nominal ${amountLabel}, lalu kirim.` : "Isi nominal berapa aja, lalu kirim.",
  ];

  const saveQr = async () => {
    setIsSaving(true);
    try {
      const element = document.getElementById(TICKET_ID);
      if (!element) throw new Error("Ticket element not found");
      const image = await toPng(element, { pixelRatio: 3, backgroundColor: "#ffffff" });
      const a = document.createElement("a");
      a.href = image;
      a.download = "QR-DANA-Donasi-SplitBill.png";
      a.click();
      setIsSaved(true);
    } catch (err) {
      console.error("Failed to save the donation QR:", err);
      toast.error("Gagal menyimpan QR. Coba screenshot halaman ini.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <Header title="Dukung SplitBill" showBackButton />

      <main className={cn("w-full max-w-[600px] flex-1 px-4 pb-8 pt-4 max-sm:pt-0", FLAT_BACKDROP)}>
        <FlatSectionsProvider>
          <div className={cn("space-y-4", FLAT_GAP)}>
            <SectionCard className="p-4">
              <div className="flex items-center gap-3">
                <HeartMiniIcon className="h-12 w-12 shrink-0" hue="violet" />
                <div className="min-w-0 flex-1">
                  <h1 className="text-base font-bold text-foreground">Bantu SplitBill terus jalan</h1>
                  <p className="text-xs text-muted-foreground">
                    Donasi kamu dipakai buat bayar server, scan AI, dan bikin fitur baru.
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard className="p-4">
              <fieldset>
                <legend className="mb-3 px-1 text-base font-bold text-foreground">Mau traktir apa?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {TIERS.map((option) => (
                    <label
                      key={option.id}
                      className="flex cursor-pointer flex-col rounded-sm border border-transparent bg-slate-50 p-3 transition-all hover:bg-slate-100 active:scale-95 has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary motion-reduce:transition-none"
                    >
                      <input
                        type="radio"
                        name="donate-tier"
                        value={option.id}
                        checked={tier.id === option.id}
                        onChange={() => {
                          haptic();
                          setTier(option);
                        }}
                        className="sr-only"
                      />
                      <span aria-hidden className="text-2xl leading-8">
                        {option.emoji}
                      </span>
                      <span className="mt-1 text-sm font-bold text-foreground">{option.name}</span>
                      <span className="text-xs text-muted-foreground">{option.description}</span>
                      <span className="mt-auto pt-2 text-base font-bold text-foreground tabular-nums">
                        {option.amount ? formatToIDR(option.amount) : "Bebas"}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </SectionCard>

            <SectionCard className="p-4">
              <div className="flex items-center justify-between gap-3 px-1">
                <h2 className="text-base font-bold text-foreground">Kirim lewat DANA</h2>
                <div className="flex h-6 w-16 shrink-0 items-center justify-center">
                  <DynamicFinLogo slug={EWALLET_LOGOS["DANA"].slug!} className="h-full w-full" />
                </div>
              </div>

              <div className="flex flex-col items-center pt-3 text-center">
                <DanaQr className="w-full max-w-[240px]" />
                <p aria-live="polite" className="mt-2 text-3xl font-bold tracking-tight text-primary tabular-nums">
                  {amountLabel}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">QR ini cuma bisa di-scan pakai aplikasi DANA</p>
              </div>

              <Button
                onClick={saveQr}
                loading={isSaving}
                className={cn("mt-4 h-12 w-full gap-2 font-bold", isSaved && "bg-emerald-50 text-emerald-600")}
              >
                {!isSaving &&
                  (isSaved ? <Check className="h-4 w-4" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />)}
                <span aria-live="polite">{isSaving ? "Menyimpan..." : isSaved ? "Tersimpan" : "Simpan QR"}</span>
              </Button>

              <ol className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                {steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-foreground">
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

            <SectionCard className="overflow-hidden">
              <a
                href={SAWERIA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <Image src="/img/logo-saweria.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-foreground">Gak pakai DANA? Lewat Saweria</span>
                  <span className="block text-xs text-muted-foreground">Bisa GoPay, OVO, ShopeePay, atau m-banking</span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="sr-only">(buka di tab baru)</span>
              </a>
            </SectionCard>

            <SectionNavRow
              href="/review"
              icon={<StarMiniIcon className="h-9 w-9 shrink-0" hue="amber" />}
              title="Dukung lewat ulasan"
              description="Gratis, dan sama-sama ngebantu"
            />
          </div>
        </FlatSectionsProvider>
      </main>

      {/* The picture people save and pay from, rendered off screen */}
      <div aria-hidden className="fixed left-[-9999px] top-[-9999px]">
        <div id={TICKET_ID} className="flex w-[320px] flex-col items-center bg-white p-6 text-center">
          <div className="flex h-7 w-20 items-center justify-center">
            <DynamicFinLogo slug={EWALLET_LOGOS["DANA"].slug!} className="h-full w-full" />
          </div>
          <DanaQr className="mt-3 w-[260px]" />
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">{amountLabel}</p>
          <p className="mt-1 text-xs text-slate-500">Donasi untuk SplitBill. Scan pakai aplikasi DANA.</p>
        </div>
      </div>
    </div>
  );
}
