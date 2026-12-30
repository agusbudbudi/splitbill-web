"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, ChevronRight, Instagram, LogOut, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import {
  EmailMiniIcon,
  HeartMiniIcon,
  HelpMiniIcon,
  OrderMiniIcon,
  ShareMiniIcon,
  StarMiniIcon,
  WalletMiniIcon,
} from "@/components/illustrations/icons/MiniIcons";
import { BrandingFooter } from "@/components/layout/BrandingFooter";
import { MyLevelCard } from "@/components/profile/MyLevelCard";
import { PremiumBanner } from "@/components/subscription/PremiumBanner";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PaymentMethodCard } from "@/components/wallet/PaymentMethodCard";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn, getAvatarUrl } from "@/lib/utils";
import { useWalletStore } from "@/store/useWalletStore";

const SHARE_DATA = {
  title: "SplitBill Online",
  text: "Guys, cobain deh SplitBill Online. Bisa scan struk otomatis pakai AI, hitung fair share, dan langsung dapet ringkasan pembayarannya. Praktis banget buat patungan! 🍱✈️",
  url: "https://www.splitbill.my.id",
};

const CONTACTS = [
  {
    label: "WhatsApp",
    value: "085559496968",
    icon: MessageCircle,
    href: "https://api.whatsapp.com/send?phone=6285559496968&text=Hi%20Admin%20%F0%9F%91%8B%0AMau%20tanya%20dong%20soal%20aplikasi%20split%20bill%20%F0%9F%99%8F",
  },
  {
    label: "Email",
    value: "split.bill.apps@gmail.com",
    icon: Mail,
    href: "mailto:split.bill.apps@gmail.com",
  },
  {
    label: "Instagram",
    value: "@splitbill.app",
    icon: Instagram,
    href: "https://instagram.com/splitbill.app",
  },
];

const WALLET_COUNT = 3;

const ROW_CLASS =
  "flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

interface RowContentProps {
  /** A mini icon, sized `h-7 w-7`. */
  icon: React.ReactNode;
  title: string;
  description: string;
  trailing?: React.ReactNode;
}

const RowContent = ({ icon, title, description, trailing }: RowContentProps) => (
  <>
    {icon}
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-bold text-foreground">{title}</span>
      <span className="block text-xs text-muted-foreground">{description}</span>
    </span>
    {trailing ?? <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />}
  </>
);

export function ProfilePanel() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const paymentMethods = useWalletStore((state) => state.paymentMethods);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isVip = user?.subscriptionStatus === "active";

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Gagal keluar. Cek koneksi internet kamu, lalu coba lagi.");
      setIsLogoutOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share(SHARE_DATA);
      } catch (error) {
        // AbortError = the user closed the share sheet
        if ((error as Error).name !== "AbortError") toast.error("Gagal membagikan. Coba lagi.");
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(`${SHARE_DATA.text}\n\nCek di sini: ${SHARE_DATA.url}`);
      toast.success("Link udah disalin");
    } catch {
      toast.error("Gagal menyalin link. Coba lagi.");
    }
  };

  return (
    <div className={MEMBER_PANEL_BLEED}>
      <FlatSectionsProvider>
        <div className={cn("space-y-4", FLAT_GAP)}>
          {/* First on the page: the panel's own padding is already part of the room for the mascot */}
          <MyLevelCard className="!mt-0 max-sm:!mt-1" />

          <SectionCard className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "h-11 w-11 shrink-0 rounded-full",
                  isVip ? "bg-gradient-gold p-0.5" : "border-2 border-primary/20",
                )}
              >
                <img
                  src={getAvatarUrl(user)}
                  alt=""
                  className="h-full w-full rounded-full bg-slate-50 object-cover"
                />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-foreground">{user?.name || "Tamu"}</h1>
                {user?.email && <p className="truncate text-sm text-muted-foreground">{user.email}</p>}
              </div>
            </div>
            <PremiumBanner
              status={(user?.subscriptionStatus as "active" | "expired" | "free") ?? "free"}
              soft
            />
          </SectionCard>

          {paymentMethods.length > 0 && (
            <SectionCard className="overflow-hidden">
              <SectionHeader title="Wallet saya" href="/member/wallet" />
              <div className="divide-y divide-slate-100">
                {paymentMethods.slice(0, WALLET_COUNT).map((method) => (
                  <PaymentMethodCard key={method.id} method={method} />
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard className="divide-y divide-slate-100 overflow-hidden">
            {paymentMethods.length === 0 && (
              <Link href="/member/wallet" className={ROW_CLASS}>
                <RowContent
                  icon={<WalletMiniIcon className="h-7 w-7" />}
                  title="Tambah wallet"
                  description="Simpan rekening biar teman gampang transfer"
                />
              </Link>
            )}
            <Link href="/member/orders" className={ROW_CLASS}>
              <RowContent
                icon={<OrderMiniIcon className="h-7 w-7" />}
                title="Pesanan saya"
                description="Riwayat pembelian dan pembayaran"
              />
            </Link>
          </SectionCard>

          <SectionCard className="overflow-hidden">
            <SectionHeader title="Dukungan dan masukan" />
            <div className="divide-y divide-slate-100">
              <Link href="/review" className={ROW_CLASS}>
                <RowContent
                  icon={<StarMiniIcon className="h-7 w-7" hue="amber" />}
                  title="Ulasan dan masukan"
                  description="Ceritain pengalaman kamu pakai SplitBill"
                />
              </Link>
              <Link href="/donate" className={ROW_CLASS}>
                <RowContent
                  icon={<HeartMiniIcon className="h-7 w-7" hue="violet" />}
                  title="Dukung developer"
                  description="Bantu SplitBill terus berkembang"
                />
              </Link>
              <button type="button" onClick={handleShare} className={ROW_CLASS}>
                <RowContent
                  icon={<ShareMiniIcon className="h-7 w-7" hue="green" />}
                  title="Bagikan SplitBill"
                  description="Ajak teman biar patungan makin gampang"
                />
              </button>
              <Link href="/faq" className={ROW_CLASS}>
                <RowContent
                  icon={<HelpMiniIcon className="h-7 w-7" />}
                  title="Pusat bantuan"
                  description="Jawaban buat pertanyaan yang sering muncul"
                />
              </Link>
              <div>
                <button
                  type="button"
                  onClick={() => setIsContactOpen((open) => !open)}
                  aria-expanded={isContactOpen}
                  aria-controls="profile-contacts"
                  className={ROW_CLASS}
                >
                  <RowContent
                    icon={<EmailMiniIcon className="h-7 w-7" />}
                    title="Hubungi kami"
                    description="WhatsApp, email, atau Instagram"
                    trailing={
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                          isContactOpen && "rotate-180",
                        )}
                        aria-hidden
                      />
                    }
                  />
                </button>
                <ul id="profile-contacts" hidden={!isContactOpen} className="border-t border-slate-100 bg-slate-50/70 py-1">
                  {CONTACTS.map(({ label, value, icon: Icon, href }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="flex min-h-11 items-center gap-2 pl-14 pr-4 text-xs transition-colors hover:bg-slate-100 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                        <span className="font-semibold text-foreground">{label}</span>
                        <span className="ml-auto truncate text-muted-foreground">{value}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionCard>

          <SectionCard className="overflow-hidden">
            <button
              type="button"
              onClick={() => setIsLogoutOpen(true)}
              className={cn(ROW_CLASS, "min-h-14 justify-center gap-2 text-sm font-bold text-destructive")}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Keluar dari akun
            </button>
          </SectionCard>

          <BrandingFooter className="pt-6" />
        </div>
      </FlatSectionsProvider>

      <ConfirmationModal
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        onConfirm={handleLogout}
        isLoading={isLoggingOut}
        icon={LogOut}
        tone="danger"
        title="Keluar dari akun?"
        description="Kamu perlu masuk lagi buat lihat split bill dan invoice kamu."
        confirmText="Ya, keluar"
      />
    </div>
  );
}
