"use client";

import React, { useState, useEffect } from "react";
import { GiftMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { SectionNavRow } from "@/components/ui/SectionNavRow";
import { useAuthStore } from "@/lib/stores/authStore";
import { useWalletStore } from "@/store/useWalletStore";
import { trackGeneral } from "@/lib/gtag";

export const ReviewRewardBanner = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { savedBills } = useWalletStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Condition 1: User must be authenticated
  // Condition 2: User must have created at least one split bill (backend record)
  // Condition 3: User has not yet claimed the review reward
  const hasBackendRecords = savedBills.some((bill) =>
    /^[0-9a-fA-F]{24}$/.test(bill.id),
  );

  const shouldShow =
    isMounted &&
    isAuthenticated &&
    hasBackendRecords &&
    !user?.hasClaimedReviewReward;

  if (!shouldShow) return null;

  return (
    <SectionNavRow
      href="/review"
      onClick={() => trackGeneral.reviewBannerClick()}
      icon={<GiftMiniIcon className="h-9 w-9" hue="amber" />}
      title="Hadiah buat kamu"
      description="Kasih ulasan singkat, lalu klaim hadiahnya. Cuma 10 detik."
    />
  );
};
