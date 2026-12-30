"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, CreditCard, Eye, FileCheck, FileText, ShoppingCart, StickyNote, Users } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { StepperV2 } from "@/components/splitbill/StepperV2";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider } from "@/components/ui/SectionCard";
import { useAuthStore } from "@/lib/stores/authStore";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import type { Invoice } from "@/lib/types/invoice";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";
import { revealRow } from "@/lib/utils/revealRow";
import { useWalletStore } from "@/store/useWalletStore";
import { getInvoiceBlocker, type InvoiceBlocker, type InvoiceSheet } from "../blocker";
import { Step1Details } from "../components/Step1Details";
import { Step2Billed } from "../components/Step2Billed";
import { Step3Items } from "../components/Step3Items";
import { Step4Payment } from "../components/Step4Payment";
import { Step5TnC } from "../components/Step5TnC";
import { Step6Preview } from "../components/Step6Preview";

const STEPS = [
  { id: 1, label: "Detail", icon: FileText },
  { id: 2, label: "Kontak", icon: Users },
  { id: 3, label: "Item", icon: ShoppingCart },
  { id: 4, label: "Bayar", icon: CreditCard },
  { id: 5, label: "Catatan", icon: StickyNote },
  { id: 6, label: "Cek", icon: Eye },
];

const LAST_STEP = STEPS.length;

const STEP_TITLES: Record<number, string> = {
  1: "Detail invoice",
  2: "Pengirim dan penerima",
  3: "Item tagihan",
  4: "Metode pembayaran",
  5: "Catatan",
  6: "Cek invoice",
};

const NEXT_LABELS: Record<number, string> = {
  1: "Lanjut ke kontak",
  2: "Lanjut ke item",
  3: "Lanjut ke pembayaran",
  4: "Lanjut ke catatan",
  5: "Lihat hasilnya",
  6: "Simpan invoice",
};

function InvoiceCreateContent() {
  const router = useRouter();
  const stepParam = Number(useSearchParams().get("step"));
  const step = STEPS.some((s) => s.id === stepParam) ? stepParam : 1;

  const { currentInvoice, billedByList, billedToList, finalizeInvoice, refreshEmptyDraft } = useInvoiceStore();
  const hasWalletMethods = useWalletStore((state) => state.paymentMethods.length > 0);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [sheet, setSheet] = useState<InvoiceSheet | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  /** Set once saved: the store already holds the next draft while the detail page loads. */
  const [saved, setSaved] = useState<Invoice | null>(null);

  useEffect(() => {
    refreshEmptyDraft();
  }, [refreshEmptyDraft]);

  const blocker = saved ? null : getInvoiceBlocker(step, currentInvoice);

  const goToStep = (next: number) => {
    router.replace(`/invoice/create?step=${next}`);
    window.scrollTo(0, 0);
  };

  const resolveBlocker = ({ step: blockedStep, targetId, sheet: form }: InvoiceBlocker) => {
    if (blockedStep !== step) {
      goToStep(blockedStep);
      return;
    }
    const nothingToPick = { by: !billedByList.length, to: !billedToList.length, item: true, method: !hasWalletMethods };
    if (form && nothingToPick[form]) {
      setSheet(form);
      return;
    }
    const target = document.getElementById(targetId);
    revealRow(target, { color: "#fef3c7" });
    if (target instanceof HTMLInputElement) target.focus({ preventScroll: true });
  };

  const handleNext = () => {
    haptic(blocker ? "error" : "medium");
    if (blocker) resolveBlocker(blocker);
    else if (step === LAST_STEP) setIsConfirming(true);
    else goToStep(step + 1);
  };

  const handleBack = () => {
    if (saved) return;
    if (step > 1) goToStep(step - 1);
    else if (canGoBackInApp()) router.back();
    else router.replace(isAuthenticated ? "/member/invoice" : "/invoice");
  };

  const handleSave = () => {
    const invoice = finalizeInvoice();
    setSaved(invoice);
    setIsConfirming(false);
    // Replace, so going back from there doesn't land on a finished wizard
    router.replace(`/history/invoice/${invoice.id}`);
  };

  const sheetProps = { sheet, onSheetChange: setSheet };

  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <Header
        title={STEP_TITLES[step]}
        showBackButton
        onBack={handleBack}
        sticky
        className="rounded-b-none shadow-none"
      />

      <div className={cn("relative flex w-full max-w-[600px] flex-1 flex-col", FLAT_BACKDROP)}>
        <div className="relative z-20 max-sm:border-b max-sm:border-slate-200/70 max-sm:bg-white">
          <StepperV2 steps={STEPS} currentStep={step} className="max-sm:bg-white" />
        </div>

        <main className="relative z-10 w-full px-4 pb-8 pt-4 max-sm:pt-0">
          <FlatSectionsProvider>
            <div key={step} className={cn("space-y-6", FLAT_GAP)}>
              {step === 1 && <Step1Details />}
              {step === 2 && <Step2Billed {...sheetProps} />}
              {step === 3 && <Step3Items {...sheetProps} />}
              {step === 4 && <Step4Payment {...sheetProps} />}
              {step === 5 && <Step5TnC />}
              {step === 6 && <Step6Preview invoice={saved ?? currentInvoice} />}
            </div>
          </FlatSectionsProvider>
        </main>
      </div>

      <div className="sticky bottom-0 z-50 mt-auto flex w-full justify-center">
        <div className="w-full max-w-[600px] bg-background px-4 pb-4 pb-safe max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white max-sm:pt-3">
          <Button
            type="button"
            variant={blocker ? "secondary" : "default"}
            loading={saved !== null}
            onClick={handleNext}
            className="h-14 w-full text-base font-bold"
          >
            {saved ? "Menyimpan..." : (blocker?.label ?? NEXT_LABELS[step])}
            {!blocker && step < LAST_STEP && <ChevronRight className="ml-2 h-5 w-5" aria-hidden />}
          </Button>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={handleSave}
        title="Simpan invoice ini?"
        description="Setelah disimpan, isinya gak bisa diubah lagi. PDF-nya bisa kamu download di halaman berikutnya."
        icon={FileCheck}
        confirmText="Ya, simpan"
        cancelText="Cek lagi"
      />
    </div>
  );
}

export default function InvoiceCreatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <LoadingIndicator />
        </div>
      }
    >
      <InvoiceCreateContent />
    </Suspense>
  );
}
