import React, { useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { RatingSpot } from "@/components/illustrations/spot/RatingSpot";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/stores/authStore";
import { trackGeneral } from "@/lib/gtag";

interface ReviewBannerProps {
  onClose?: () => void;
}

export const ReviewBanner: React.FC<ReviewBannerProps> = ({ onClose }) => {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(true);
  const { user, isAuthenticated } = useAuthStore();

  const showRewardCopy = !isAuthenticated || (isAuthenticated && !user?.hasClaimedReviewReward);

  // Auto-hide logic can be added here if needed, but for now we keep it persistent until closed
  // or user navigates away.

  const handleClose = () => {
    trackGeneral.reviewBannerClose();
    setIsVisible(false);
    if (onClose) {
      onClose();
    }
  };

  const handleDismis = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleClose();
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      // Below lg the fixed bottom nav (Footer) (and its raised Scan button) owns the last ~100px: float above it.
      // mt-4: gap above the card once it rests at the end of the page
      className="sticky bottom-[calc(104px+env(safe-area-inset-bottom))] lg:bottom-6 z-[45] mt-4 w-full px-4 pointer-events-none"
    >
      <div className="relative mx-auto max-w-[600px] pointer-events-auto">
        {/* Whole card opens the review page; the X sits on top of it */}
        <button
          type="button"
          onClick={() => {
            trackGeneral.reviewBannerClick();
            router.push("/review");
          }}
          className="flex w-full items-center gap-2.5 rounded-md border border-slate-200/80 bg-white py-2 pl-2 pr-11 text-left shadow-[0_10px_30px_rgba(15,23,42,0.14)] transition-transform active:scale-[0.99] cursor-pointer"
        >
          <RatingSpot className="h-12 w-12" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold leading-snug text-foreground">
              {showRewardCopy ? "Review dapat +5 kuota Scan AI" : "Suka sama SplitBill?"}
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-primary">
              {showRewardCopy ? "Tulis review sekarang" : "Kasih rating bintang 5"}
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={handleDismis}
          aria-label="Tutup"
          className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};
