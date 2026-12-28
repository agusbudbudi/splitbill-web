"use client";

import React, { useImperativeHandle, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { FLAT_GAP, SectionCard, useFlatSections } from "@/components/ui/SectionCard";
import { Card } from "@/components/ui/Card";
import { formatToIDR, cn, getFriendAvatarUrl } from "@/lib/utils";
import {
  ArrowRight,
  Copy,
  Check,
  ChevronDown,
  Calendar,
} from "lucide-react";
import { SplitBadge } from "./SplitBadge";
import {
  useBillCalculations,
  SplitBillData,
  SettlementInstruction,
  BillItem,
} from "@/hooks/useBillCalculations";
import { useWalletStore } from "@/store/useWalletStore";
import { toast } from "sonner";
import { DynamicFinLogo } from "@/components/wallet/DynamicFinLogo";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import { Share2 } from "lucide-react";
import * as htmlToImage from "html-to-image";
import { SocialSplitBillReceipt } from "./SocialSplitBillReceipt";
import { MonitorStatusButton } from "./MonitorStatusButton";
import { trackSplitBill, trackWallet } from "@/lib/gtag";
import { useAuthStore } from "@/lib/stores/authStore";
import { SecureDraftBanner } from "./SecureDraftBanner";
import { UploadedStrukSection } from "./UploadedStrukSection";
import { BackendReceiptImage } from "@/lib/api/split-bills";
import { TransferMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { haptic } from "@/lib/utils/haptics";
import { extraCostIcon } from "./extraCostIcon";

export interface BillSummaryHandle {
  triggerShare: () => void;
  triggerShareText: () => void;
  isSharing: boolean;
}

interface BillSummaryProps {
  billData?: SplitBillData & {
    id: string;
    activityName: string;
    date: string;
    selectedPaymentMethodIds?: string[];
    paymentMethodSnapshots?: any[];
    receiptImages?: BackendReceiptImage[];
  };
  showDownload?: boolean;
  isPublic?: boolean;
  /** Hide the Bagikan + Salin Link buttons (used when they're shown in a parent card instead) */
  hideShareActions?: boolean;
  /** Hide the Monitor Status Bayar button (used when the parent renders it elsewhere on the page) */
  hideMonitorButton?: boolean;
  /** Keep the summary header as a floating card even in flat (mobile) mode,
   *  e.g. on the detail page where it sits on a gradient. */
  floatingHeader?: boolean;
}

export const BillSummary = React.forwardRef<BillSummaryHandle, BillSummaryProps>(
  function BillSummaryInner({
    billData,
    showDownload = true,
    isPublic = false,
    hideShareActions = false,
    hideMonitorButton = false,
    floatingHeader = false,
  }: BillSummaryProps, ref) {
    const store = useSplitBillStore();
    const { paymentMethods: storePaymentMethods } = useWalletStore();
    const { isAuthenticated } = useAuthStore();
    const flat = useFlatSections();

    // Use props if provided, otherwise fall back to store
    const dataForCalc = billData
      ? {
        people: billData.people,
        expenses: billData.expenses,
        additionalExpenses: billData.additionalExpenses,
      }
      : undefined;

    const { balances, totalSpent, settlementInstructions, pairwiseInstructions, badges } =
      useBillCalculations(dataForCalc);
    const [settlementMode, setSettlementMode] = useState<"simplified" | "pairwise">("simplified");
    const activeInstructions =
      settlementMode === "simplified" ? settlementInstructions : pairwiseInstructions;

    // Simplified & pairwise sering menghasilkan rincian yang identik (mis.
    // cuma ada 1 pembayar/1 penerima), jadi toggle-nya cuma ditampilkan
    // kalau hasilnya beneran beda.
    const serializeInstructions = (list: SettlementInstruction[]) =>
      list
        // amount is an unrounded float (division/multiplication chains), so
        // simplified vs pairwise can differ only by a fraction of a rupiah —
        // round before comparing or the toggle shows up for "identical" results.
        .map((inst) => `${inst.from}|${inst.to}|${Math.round(inst.amount)}`)
        .sort()
        .join(";");
    const showSettlementModeToggle =
      serializeInstructions(settlementInstructions) !== serializeInstructions(pairwiseInstructions);

    const people = billData ? billData.people : store.people;
    const expenses = billData ? billData.expenses : store.expenses;
    const additionalExpenses = billData
      ? billData.additionalExpenses
      : store.additionalExpenses;
    const activityName = billData ? billData.activityName : store.activityName;
    const receiptImages = billData
      ? billData.receiptImages || []
      : store.uploadedReceiptImages;
    const selectedPaymentMethodIds = billData
      ? billData.selectedPaymentMethodIds || []
      : store.selectedPaymentMethodIds;

    // Use snapshots if available (for public view), otherwise fallback to store
    const effectivePaymentMethods = billData?.paymentMethodSnapshots?.length
      ? billData.paymentMethodSnapshots
      : storePaymentMethods;

    const selectedMethods = effectivePaymentMethods.filter((m: any) =>
      selectedPaymentMethodIds.includes(m.id),
    );

    // Manage expanded state per person for details
    const [expandedPeople, setExpandedPeople] = React.useState<
      Record<string, boolean>
    >({});

    const togglePerson = (name: string) => {
      const isNowOpen = !expandedPeople[name];
      setExpandedPeople((prev) => ({
        ...prev,
        [name]: isNowOpen,
      }));
      trackSplitBill.toggleDetails(isNowOpen);
    };

    const [isSharing, setIsSharing] = React.useState(false);
    const socialReceiptRef = React.useRef<HTMLDivElement>(null);
    // Will be wired up after handleShareSocial is defined
    const handleShareSocialRef = React.useRef<(() => Promise<void>) | null>(null);

    const handleShareSocial = async () => {
      if (!socialReceiptRef.current) return;

      setIsSharing(true);
      const toastId = toast.loading("Lagi bikin gambar rincian...");

      try {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const dataUrl = await htmlToImage.toPng(socialReceiptRef.current, {
          quality: 1,
          pixelRatio: 2,
          backgroundColor: "#ffffff",
          cacheBust: true,
        });

        const fileName = `SplitBill-${activityName?.replace(/\s+/g, "-") || "Summary"}-${new Date().getTime()}.png`;
        const currentUrl =
          typeof window !== "undefined" ? window.location.href.split("?")[0] : "";
        const origin = typeof window !== "undefined" ? window.location.origin : "https://www.splitbill.my.id";
        const shareUrl = billData?.id ? `${origin}/history/split-bill/${billData.id}` : currentUrl;

        const instructionsText = activeInstructions.length > 0
          ? "\n\nRincian Transfer:\n" + activeInstructions.map(inst => `• ${inst.from} ➡️ ${inst.to}: ${formatToIDR(inst.amount)}`).join("\n")
          : "";

        const paymentMethodsText = selectedMethods.length > 0
          ? "\n\nMetode Pembayaran:\n" + selectedMethods.map(m => `• ${m.providerName} - ${m.accountNumber || m.phoneNumber} (a.n. ${m.accountName})`).join("\n")
          : "";

        const caption = `💸 Habis seru-seruan bareng di "${activityName || "Makan-makan"}"!\n\nTotal tagihannya ${formatToIDR(totalSpent)}. Biar pertemanan makin asik, yuk lunasin tagihannya ya! 😉✨${instructionsText}${paymentMethodsText}\n\nCek rincian lengkapnya di sini:\n🔗 ${shareUrl}\n\nPowered by www.splitbill.my.id`;

        // Pre-copy text to clipboard as many apps ignore 'text' when 'files' are shared
        try {
          await navigator.clipboard.writeText(caption);
        } catch (clipErr) {
          console.warn("Auto-copy to clipboard failed:", clipErr);
        }

        // Try native share if available
        if (
          typeof navigator !== "undefined" &&
          navigator.share &&
          navigator.canShare
        ) {
          try {
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], fileName, { type: "image/png" });

            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: activityName || "Split Bill Summary",
                text: caption,
              });
              trackSplitBill.share("share_api", billData?.id || "");
              toast.success("Gambar dibagikan", {
                description: "Teks rinciannya juga udah tersalin, tinggal tempel.",
                id: toastId,
                duration: 4000
              });
              return;
            }
          } catch (shareErr) {
            console.warn(
              "Native share failed, falling back to download:",
              shareErr,
            );
          }
        }

        // Fallback: Download behavior
        const link = document.createElement("a");
        link.download = fileName;
        link.href = dataUrl;
        link.click();

        trackSplitBill.share("download_image", billData?.id || "");

        toast.success("Gambar tersimpan", {
          description: "Teks rinciannya juga udah tersalin, tinggal tempel.",
          id: toastId,
        });
      } catch (err) {
        console.error("Sharing failed:", err);
        toast.error("Gagal bikin gambar, coba lagi", { id: toastId });
      } finally {
        setIsSharing(false);
      }
    };

    const handleShareText = async () => {
      const currentUrl =
        typeof window !== "undefined" ? window.location.href.split("?")[0] : "";
      const origin = typeof window !== "undefined" ? window.location.origin : "https://www.splitbill.my.id";
      const shareUrl = billData?.id ? `${origin}/history/split-bill/${billData.id}` : currentUrl;

      const instructionsText = activeInstructions.length > 0
        ? "\n\nRincian Transfer:\n" + activeInstructions.map(inst => `• ${inst.from} ➡️ ${inst.to}: ${formatToIDR(inst.amount)}`).join("\n")
        : "";

      const paymentMethodsText = selectedMethods.length > 0
        ? "\n\nMetode Pembayaran:\n" + selectedMethods.map(m => `• ${m.providerName} - ${m.accountNumber || m.phoneNumber} (a.n. ${m.accountName})`).join("\n")
        : "";

      const caption = `💸 Habis seru-seruan bareng di "${activityName || "Makan-makan"}"!\n\nTotal tagihannya ${formatToIDR(totalSpent)}. Biar pertemanan makin asik, yuk lunasin tagihannya ya! 😉✨${instructionsText}${paymentMethodsText}\n\nCek rincian lengkapnya di sini:\n🔗 ${shareUrl}\n\nPowered by www.splitbill.my.id`;

      if (
        typeof navigator !== "undefined" &&
        navigator.share
      ) {
        try {
          await navigator.share({
            title: activityName || "Split Bill Summary",
            text: caption,
          });
          trackSplitBill.share("share_api", billData?.id || "");
          toast.success("Rincian dibagikan");
          return;
        } catch (shareErr) {
          console.warn(
            "Native share failed, falling back to copy:",
            shareErr,
          );
        }
      }

      try {
        await navigator.clipboard.writeText(caption);
        trackSplitBill.share("copy_link", billData?.id || "");
        toast.success("Rincian dan link tersalin", {
          description: "Tinggal paste ke teman-temanmu.",
        });
      } catch (err) {
        console.error("Clipboard copy failed:", err);
        toast.error("Gagal menyalin rincian");
      }
    };

    // Keep ref in sync so useImperativeHandle can reference it
    handleShareSocialRef.current = handleShareSocial;
    const handleShareTextRef = React.useRef<(() => Promise<void>) | null>(null);
    handleShareTextRef.current = handleShareText;

    // Expose share trigger to parent via ref
    useImperativeHandle(ref, () => ({
      triggerShare: () => handleShareSocialRef.current?.(),
      triggerShareText: () => handleShareTextRef.current?.(),
      isSharing,
    }), [isSharing]);

    // Inline "Tersalin" state on the copy button replaces the toast
    const [copiedMethodId, setCopiedMethodId] = useState<string | null>(null);
    const copiedTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const handleCopyMethod = async (id: string, number: string, provider: string) => {
      try {
        await navigator.clipboard.writeText(number);
      } catch {
        toast.error("Gagal menyalin nomor");
        return;
      }
      haptic();
      trackWallet.copyAccount(provider);
      setCopiedMethodId(id);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopiedMethodId(null), 2000);
    };

    // Copy a transfer amount as plain digits (what banking apps accept)
    const [copiedTransferIdx, setCopiedTransferIdx] = useState<number | null>(null);
    const copiedTransferTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const handleCopyAmount = async (idx: number, amount: number) => {
      try {
        await navigator.clipboard.writeText(String(Math.round(amount)));
      } catch {
        toast.error("Gagal menyalin nominal");
        return;
      }
      haptic();
      setCopiedTransferIdx(idx);
      if (copiedTransferTimer.current) clearTimeout(copiedTransferTimer.current);
      copiedTransferTimer.current = setTimeout(() => setCopiedTransferIdx(null), 2000);
    };

    const handleCopyLink = () => {
      handleShareText();
    };

    if (
      people.length === 0 ||
      (!billData &&
        store.expenses.length === 0 &&
        store.additionalExpenses.length === 0)
    ) {
      return null;
    }

    const dateToDisplay = billData ? new Date(billData.date) : new Date();
    const currentDate = dateToDisplay.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const HeaderCard = floatingHeader ? Card : SectionCard;
    const involvedPeople = people.filter((name) => balances[name].paid > 0 || balances[name].spent > 0);

    const getBadgeIcon = (badge: string) => {
      switch (badge) {
        case "Si Paling Traktir":
          return "💳";
        case "Si Paling Sultan":
          return "👑";
        case "Si Paling Hemat":
          return "🍃";
        default:
          return "✨";
      }
    };

    const getRibbonColor = (badge: string) => {
      switch (badge) {
        case "Si Paling Traktir":
          return "bg-emerald-100 text-emerald-700";
        case "Si Paling Sultan":
          return "bg-amber-100 text-amber-700";
        case "Si Paling Hemat":
          return "bg-blue-100 text-blue-700";
        default:
          return "bg-primary/10 text-primary";
      }
    };

    return (
      <div className={cn("space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none", flat && FLAT_GAP)}>
        <HeaderCard className="shadow-md overflow-hidden relative">
          {!isAuthenticated && !isPublic && !billData && (
            <SecureDraftBanner />
          )}

          {/* Decorative background element */}
          {!flat && <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />}

          <div className="p-4 space-y-4 relative z-10">
            {/* Header */}
            <div className="flex flex-col gap-4">
              <div className="space-y-1 min-w-0">
                <h2 className="text-xl font-black text-foreground truncate">
                  {activityName || "Aktivitas Tanpa Nama"}
                </h2>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {currentDate}
                  {typeof window !== "undefined" &&
                    new URLSearchParams(window.location.search).get(
                      "new"
                    ) === "true" && (
                      <span className="text-[10px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">
                        Baru
                      </span>
                    )}
                </p>
              </div>

              {/* Total + who's in */}
              <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted-foreground">Total tagihan</p>
                  <p className="text-3xl font-black text-primary tracking-tight tabular-nums">
                    {formatToIDR(totalSpent)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <div className="flex -space-x-2">
                    {involvedPeople.slice(0, 4).map((name) => (
                      <img
                        key={name}
                        src={getFriendAvatarUrl(name, 64)}
                        alt=""
                        title={name}
                        className="h-8 w-8 rounded-full border-2 border-white bg-white"
                      />
                    ))}
                    {involvedPeople.length > 4 && (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[11px] font-bold text-slate-600">
                        +{involvedPeople.length - 4}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground">{involvedPeople.length} orang</p>
                </div>
              </div>
            </div>

            {/* Settlement Instructions */}
            {(settlementInstructions.length > 0 || pairwiseInstructions.length > 0) && (
              <div className="space-y-3 rounded-md bg-gradient-to-br from-primary to-blue-600 p-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
                    <TransferMiniIcon className="h-6 w-6" hue="blue" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white">Instruksi transfer</p>
                    <p className="text-xs text-white/80">
                      {activeInstructions.length} transfer biar semua lunas
                    </p>
                  </div>
                </div>
                {showSettlementModeToggle && (
                  <SegmentedControl
                    className="p-0"
                    options={[
                      { id: "simplified", label: "Paling sedikit" },
                      { id: "pairwise", label: "Per transaksi" },
                    ]}
                    activeId={settlementMode}
                    onChange={(id) => setSettlementMode(id as "simplified" | "pairwise")}
                  />
                )}
                <div className="grid gap-2">
                  {activeInstructions.map((inst, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-md bg-white px-3 py-2.5"
                    >
                      <img
                        src={getFriendAvatarUrl(inst.from, 72)}
                        className="h-9 w-9 shrink-0 rounded-full border border-slate-100 bg-white"
                        alt=""
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">{inst.from}</p>
                        <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                          <ArrowRight className="h-3 w-3 shrink-0" />
                          ke
                          <img
                            src={getFriendAvatarUrl(inst.to, 40)}
                            className="h-4 w-4 shrink-0 rounded-full bg-white"
                            alt=""
                          />
                          <span className="truncate font-semibold text-foreground/80">{inst.to}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAmount(idx, inst.amount)}
                        aria-label={`Salin nominal ${formatToIDR(inst.amount)}`}
                        className="flex shrink-0 flex-col items-end rounded-md px-1.5 py-0.5 transition-colors hover:bg-primary/5 active:scale-95 cursor-pointer"
                      >
                        <span className="text-base font-black text-primary tabular-nums">
                          {formatToIDR(inst.amount)}
                        </span>
                        <span
                          className={cn(
                            "flex items-center gap-0.5 text-[11px] font-semibold",
                            copiedTransferIdx === idx ? "text-emerald-600" : "text-muted-foreground",
                          )}
                        >
                          {copiedTransferIdx === idx ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedTransferIdx === idx ? "Tersalin" : "Salin nominal"}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </HeaderCard>

        {/* Payment Methods Card */}
        {selectedMethods.length > 0 && (
          <SectionCard className="p-3 shadow-md overflow-hidden relative">
            {!flat && <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />}
            <div className="space-y-3 relative z-10">
              <h3 className="text-base font-bold text-foreground px-1">
                Metode pembayaran
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {selectedMethods.map((method) => {
                  const logoInfo = getProviderLogoInfo(
                    method.providerName,
                    method.type === "bank" ? "bank" : "ewallet"
                  );
                  const number = method.accountNumber || method.phoneNumber || "";
                  const isCopied = copiedMethodId === method.id;
                  return (
                    <div
                      key={method.id}
                      className="flex items-center gap-2.5 rounded-md border border-slate-200/80 bg-white p-3"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-100 bg-white p-1.5">
                        {logoInfo.slug ? (
                          <DynamicFinLogo
                            slug={logoInfo.slug}
                            alt={method.providerName}
                            className="w-full h-full"
                          />
                        ) : (
                          <img
                            src={logoInfo.image}
                            alt={method.providerName}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-muted-foreground">
                          {method.providerName}
                        </p>
                        <p className="truncate text-base font-bold leading-snug text-foreground tabular-nums">
                          {number}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          a.n. {method.accountName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyMethod(method.id, number, method.providerName)}
                        aria-label={`Salin nomor ${method.providerName}`}
                        className={cn(
                          // Fixed width: "Tersalin" is wider than "Salin" and would squeeze the number
                          "flex h-10 w-[5.5rem] shrink-0 items-center justify-center gap-1 rounded-full text-sm font-bold transition-colors active:scale-95 cursor-pointer",
                          isCopied
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-primary/10 text-primary hover:bg-primary/15",
                        )}
                      >
                        {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {isCopied ? "Tersalin" : "Salin"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </SectionCard>
        )}

        {/* Detailed Expenses & Costs Card */}
        <SectionCard className="p-3 shadow-md overflow-hidden relative">
          {!flat && <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />}
          <div className="space-y-4 relative z-10">
            {/* Person Breakdown */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-foreground px-1">
                Rincian per orang
              </h3>
              <div className="grid gap-2">
                {people
                  .filter((name) => {
                    const b = balances[name];
                    return b.paid > 0 || b.spent > 0;
                  })
                  .map((name) => {
                    const b = balances[name];
                    const diff = b.spent - b.paid;
                    // Shares are unrounded floats; under half a rupiah is settled
                    const isSettled = Math.abs(diff) < 0.5;
                    const isOwed = diff < 0;
                    const badge = badges[name]?.[0];
                    const canExpand = b.items.length > 0;
                    const isOpen = !!expandedPeople[name];

                    return (
                      <div
                        key={name}
                        className="overflow-hidden rounded-md border border-slate-200/80 bg-white"
                      >
                        {/* Person header: tap to show their items */}
                        <button
                          type="button"
                          onClick={() => canExpand && togglePerson(name)}
                          aria-expanded={canExpand ? isOpen : undefined}
                          className={cn(
                            "flex w-full items-center gap-3 px-3 py-3 text-left",
                            canExpand && "cursor-pointer transition-colors hover:bg-slate-50 active:bg-slate-100",
                          )}
                        >
                          <img
                            src={getFriendAvatarUrl(name, 72)}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-full border border-slate-100 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-foreground">{name}</p>
                            {badge && (
                              <span
                                className={cn(
                                  "mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
                                  getRibbonColor(badge),
                                )}
                              >
                                <span aria-hidden>{getBadgeIcon(badge)}</span>
                                {badge}
                              </span>
                            )}
                          </div>
                          <div className="shrink-0 text-right">
                            {isSettled ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                                <Check className="h-3.5 w-3.5" />
                                Lunas
                              </span>
                            ) : (
                              <>
                                <p
                                  className={cn(
                                    "text-xs font-semibold",
                                    isOwed ? "text-emerald-600" : "text-destructive",
                                  )}
                                >
                                  {isOwed ? "Akan terima" : "Harus bayar"}
                                </p>
                                <p
                                  className={cn(
                                    "text-base font-black tabular-nums",
                                    isOwed ? "text-emerald-600" : "text-destructive",
                                  )}
                                >
                                  {formatToIDR(Math.abs(diff))}
                                </p>
                              </>
                            )}
                          </div>
                          {canExpand && (
                            <ChevronDown
                              className={cn(
                                "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                                isOpen && "rotate-180",
                              )}
                            />
                          )}
                        </button>

                        {/* Items list */}
                        <AnimatePresence initial={false}>
                          {canExpand && isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-2 border-t border-dashed border-slate-200 px-3 py-2.5">
                                {b.items.map((item: BillItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-start justify-between gap-3 text-xs"
                                  >
                                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                                      <span className="truncate text-foreground/80">
                                        {item.name}
                                      </span>
                                      {item.share < 0 && (
                                        <span className="rounded-full bg-emerald-50 px-1.5 text-[10px] font-bold text-emerald-600">
                                          Diskon
                                        </span>
                                      )}
                                      {item.isAdditional && (
                                        <SplitBadge
                                          type={
                                            item.method === "prop"
                                              ? "proportionally"
                                              : "equally"
                                          }
                                          className="text-[10px]"
                                        />
                                      )}
                                    </div>
                                    <span
                                      className={cn(
                                        "shrink-0 font-semibold tabular-nums",
                                        item.share < 0 ? "text-emerald-600" : "text-foreground",
                                      )}
                                    >
                                      {formatToIDR(item.share)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Paid vs share */}
                        <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50/70">
                          <div className="px-3 py-2">
                            <p className="text-[11px] text-muted-foreground">Sudah bayar</p>
                            <p className="text-sm font-bold text-foreground tabular-nums">
                              {formatToIDR(b.paid)}
                            </p>
                          </div>
                          <div className="px-3 py-2 text-right">
                            <p className="text-[11px] text-muted-foreground">Bagian dia</p>
                            <p className="text-sm font-bold text-primary tabular-nums">
                              {formatToIDR(b.spent)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Expenses Detail Card */}
        {((expenses && expenses.length > 0) || (additionalExpenses && additionalExpenses.length > 0)) && (
          <SectionCard className="p-3 shadow-md overflow-hidden relative">
            {!flat && <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />}
            <div className="space-y-5 relative z-10">
              {/* Item Pengeluaran */}
              {expenses && expenses.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-base font-bold text-foreground">
                      Item pengeluaran
                    </h3>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {expenses.length} item
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 px-1">
                    {expenses.map((expense) => (
                      <div key={expense.id} className="space-y-1.5 py-3">
                        <div className="flex items-start justify-between gap-3">
                          <p className="min-w-0 flex-1 break-words text-sm font-semibold text-foreground">
                            {expense.item}
                          </p>
                          <span className="shrink-0 text-sm font-bold text-foreground tabular-nums">
                            {formatToIDR(expense.amount)}
                          </span>
                        </div>
                        <ItemMeta paidBy={expense.paidBy} who={expense.who} people={people} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Expenses Info Section */}
              {additionalExpenses && additionalExpenses.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-foreground px-1">
                    Biaya & potongan tambahan
                  </h3>
                  <div className="divide-y divide-slate-100 px-1">
                    {additionalExpenses.map((adx) => {
                      const isNegative = adx.amount < 0;
                      const { icon: CostIcon, hue } = extraCostIcon(adx.name, adx.amount);
                      return (
                        <div key={adx.id} className="flex items-start gap-3 py-3">
                          <CostIcon className="h-8 w-8" hue={hue} />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                                <p className="break-words text-sm font-semibold text-foreground">{adx.name}</p>
                                <SplitBadge type={adx.splitType} />
                              </div>
                              <span
                                className={cn(
                                  "shrink-0 text-sm font-bold tabular-nums",
                                  isNegative ? "text-emerald-600" : "text-foreground",
                                )}
                              >
                                {formatToIDR(adx.amount)}
                              </span>
                            </div>
                            {isNegative ? (
                              <p className="text-xs text-muted-foreground">
                                Potongan merchant, dibagi ke {adx.who.filter((w) => people.includes(w)).length} orang
                              </p>
                            ) : (
                              <ItemMeta paidBy={adx.paidBy} who={adx.who} people={people} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </SectionCard>
        )}

        {/* Uploaded Struk Card */}
        {receiptImages.length > 0 && (
          <SectionCard className="p-3 shadow-md overflow-hidden relative">
            {!flat && <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />}
            <div className="relative z-10">
              <UploadedStrukSection images={receiptImages} />
            </div>
          </SectionCard>
        )}

        {/* Action Buttons (Share/Download/Monitor) */}
        {!(hideShareActions && (isPublic || hideMonitorButton)) && (
        <div className="space-y-3 mt-4 mb-0 relative group/actions">
          {/* If not showing download (Locked State), show a teaser/overlay */}
          {!showDownload && !isPublic && !hideShareActions && (
            <div className="absolute inset-x-0 bottom-0 h-24 z-20 flex flex-col items-center justify-end pb-2 mb-0 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none">
              <div className="bg-white border border-primary/10 px-3 py-1.5 rounded-full shadow-lg shadow-primary/5 flex items-center gap-1.5 animate-bounce-subtle">
                <span className="text-[10px] font-bold text-primary">
                  Simpan dulu yuk! Biar bisa di share bill Aesthetic kamu 📸
                </span>
              </div>
            </div>
          )}

          {!hideShareActions && (
            <div
              className={cn(
                "grid grid-cols-2 gap-2 transition-all duration-500",
                !showDownload && "pointer-events-none",
              )}
            >
              <button
                onClick={() => {
                  trackSplitBill.share("share_button", billData?.id || "");
                  handleShareSocial();
                }}
                disabled={isSharing || !showDownload}
                className={cn(
                  "h-12 rounded-sm font-bold gap-2 text-sm transition-all active:scale-[0.98] bg-primary text-white shadow-lg shadow-primary/20 flex items-center justify-center group cursor-pointer",
                  (isSharing || !showDownload) && "opacity-70 cursor-not-allowed",
                )}
              >
                <Share2
                  className={cn(
                    "w-4 h-4 group-hover:rotate-12 transition-transform",
                    isSharing && "animate-pulse",
                  )}
                />
                {isSharing ? "..." : "Bagikan"}
              </button>

              <button
                onClick={handleCopyLink}
                disabled={!showDownload}
                className={cn(
                  "h-12 rounded-sm font-bold gap-2 text-sm transition-all active:scale-[0.98] bg-white border border-primary/20 text-primary hover:bg-primary/5 flex items-center justify-center group cursor-pointer",
                  !showDownload && "opacity-70 cursor-not-allowed",
                )}
              >
                <Copy className="w-4 h-4 group-hover:scale-110 transition-transform" />
                Salin Link
              </button>
            </div>
          )}

          {!isPublic && !hideMonitorButton && (
            <MonitorStatusButton
              billId={billData?.id}
              activityName={activityName}
              settlementInstructions={settlementInstructions}
              selectedPaymentMethodIds={selectedPaymentMethodIds}
              disabled={!showDownload}
            />
          )}
        </div>
        )}

        {/* Hidden Social Receipt for Capture */}
        <div className="fixed -left-[2000px] top-0 pointer-events-none">
          <SocialSplitBillReceipt
            ref={socialReceiptRef}
            billId={billData?.id}
            data={{
              people,
              activityName: activityName || "Laporan Keuangan Tongkrongan",
              totalSpent,
              settlementInstructions: activeInstructions,
              balances,
              badges,
              selectedMethods,
              expenses: [], // Not needed for the receipt
              additionalExpenses: [], // Not needed for the receipt
            }}
          />
        </div>

      </div>
    );
  }
);

/** "Temen 1 bayar · dibagi [avatars] 2 orang" line under a summary item. */
function ItemMeta({ paidBy, who: rawWho, people }: { paidBy: string; who: string[]; people: string[] }) {
  // A split list can still hold names no longer in the bill; count only current people
  const who = people.length > 0 ? rawWho.filter((name) => people.includes(name)) : rawWho;
  const everyone = who.length > 1 && people.length > 0 && people.every((p) => who.includes(p));
  const shown = who.slice(0, 4);
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
      {paidBy ? (
        <span className="inline-flex items-center gap-1">
          <img src={getFriendAvatarUrl(paidBy, 40)} alt="" className="h-4 w-4 rounded-full bg-white" />
          <span className="font-semibold text-foreground/80">{paidBy}</span> bayar
        </span>
      ) : (
        <span className="font-semibold text-amber-600">Belum ada pembayar</span>
      )}
      {who.length > 0 && (
        <>
          <span aria-hidden className="text-slate-300">•</span>
          <span className="inline-flex items-center gap-1">
            dibagi
            <span className="flex -space-x-1">
              {shown.map((name) => (
                <img
                  key={name}
                  src={getFriendAvatarUrl(name, 40)}
                  alt=""
                  title={name}
                  className="h-4 w-4 rounded-full bg-white ring-1 ring-white"
                />
              ))}
            </span>
            {everyone ? "semua" : who.length === 1 ? who[0] : `${who.length} orang`}
          </span>
        </>
      )}
    </div>
  );
}

BillSummary.displayName = "BillSummary";
