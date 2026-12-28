"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { trackPublic } from "@/lib/gtag";
import { SplitBillAgainBanner } from "./SplitBillAgainBanner";

const TITLE = "Giliran kamu yang bayarin?";
const DESCRIPTION = "Bagi tagihanmu dalam 1 menit, gratis.";

interface PublicBillAcquisitionCtaProps {
  billId: string;
  people: string[];
  placement: "top" | "bottom";
}

/**
 * Acquisition CTA for viewers of a shared bill who don't own it. Participants
 * go through the store rather than the `participants` query param: names in
 * the URL would reach GA4 through page_location.
 */
export function PublicBillAcquisitionCta({
  billId,
  people,
  placement,
}: PublicBillAcquisitionCtaProps) {
  const hasOwnDraft = useSplitBillStore(
    (state) =>
      state.people.length > 0 ||
      state.expenses.length > 0 ||
      state.additionalExpenses.length > 0 ||
      state.activityName.trim().length > 0 ||
      !!state.draftId ||
      state.uploadedReceiptImages.length > 0 ||
      state.scannedReceiptImages.length > 0,
  );
  const willPrefill = !hasOwnDraft && people.length > 0;

  const handleClick = () => {
    trackPublic.acquisitionCtaClick({
      billId,
      placement,
      participantCount: people.length,
      prefilled: willPrefill,
    });
    // Never overwrite a draft the viewer already started.
    if (willPrefill) {
      useSplitBillStore.getState().setPeople(people);
    }
  };

  if (placement === "top") {
    return (
      <Link
        href="/split-bill"
        onClick={handleClick}
        className="flex items-center gap-3 rounded-md bg-white p-3 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition-transform active:scale-[0.99] group"
      >
        <img
          src="/img/feature-splitbill-scan.png"
          alt=""
          className="h-11 w-11 shrink-0 object-contain"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">{TITLE}</p>
          <p className="text-xs text-muted-foreground">{DESCRIPTION}</p>
        </div>
        <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 text-xs font-bold text-primary">
          Coba
          <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    );
  }

  // Bottom: same banner as the owner's "Split bill lagi?", with this copy
  return (
    <SplitBillAgainBanner
      title={TITLE}
      description={DESCRIPTION}
      ctaLabel="Coba gratis"
      onClick={handleClick}
    />
  );
}
