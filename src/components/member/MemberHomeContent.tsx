"use client";

import React from "react";
import { LatestBlogSlider } from "@/components/blog/LatestBlogSlider";
import { AIScanEncourageBanner } from "@/components/home/AIScanEncourageBanner";
import { EntryPointSection } from "@/components/home/EntryPointSection";
import { FAQCard } from "@/components/home/FAQCard";
import { HomeBillsSection } from "@/components/home/HomeBillsSection";
import { HomeHero } from "@/components/home/HomeHero";
import { NavigationMenu } from "@/components/home/NavigationMenu";
import { OngoingSplitBillCard } from "@/components/home/OngoingSplitBillCard";
import { ReviewRewardBanner } from "@/components/home/ReviewRewardBanner";
import { MyLevelCard } from "@/components/profile/MyLevelCard";
import { PromoBanner } from "@/components/ui/PromoBanner";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED } from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { useWalletStore } from "@/store/useWalletStore";

export function MemberHomeContent() {
  const billCount = useWalletStore((state) => state.savedBills.length);
  const isLoading = useWalletStore((state) => state.isLoading);
  const loadError = useWalletStore((state) => state.error);
  const hasActiveBill = useSplitBillStore(
    (state) =>
      Boolean(state.activityName?.trim()) || state.expenses.length > 0 || state.people.length > 0,
  );

  // Only once we know there really are no bills
  const isNewUser = billCount === 0 && !isLoading && !loadError;

  return (
    <div className={cn(MEMBER_PANEL_BLEED, "max-sm:pt-0")}>
      <HomeHero isNewUser={isNewUser} hasDraft={hasActiveBill}>
        {/* The draft in progress, or a way to start one */}
        {hasActiveBill ? <OngoingSplitBillCard /> : <AIScanEncourageBanner />}
      </HomeHero>

      <FlatSectionsProvider>
        <div className={cn("mt-4 space-y-4 max-sm:mt-3", FLAT_GAP)}>
          <NavigationMenu />
          <HomeBillsSection />
          <ReviewRewardBanner />
          <MyLevelCard />
          <EntryPointSection title="Rekomendasi buat kamu" />
          <div className="max-sm:!my-3">
            <PromoBanner
              isCompact
              image="/img/promoBanner-split-later.jpg"
              titleHighlight="split bill belakangan"
              ctaText="Coba Split Later"
            />
          </div>
          <LatestBlogSlider />
          <FAQCard />
        </div>
      </FlatSectionsProvider>
    </div>
  );
}
