"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { StarRating } from "@/components/review/StarRating";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/constants";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

interface DropOffSurveyBottomSheetProps {
  isOpen: boolean;
  /** Sent or skipped: carry on going back. */
  onComplete: () => void;
  step: number;
}

const OTHER = "Lainnya";
const DETAIL_ID = "drop-off-detail";

const REASONS: Record<number, string[]> = {
  1: ["Susah nambah atau cari teman", "Gak bisa ambil dari kontak HP", "Bingung cara nambahin nama"],
  2: [
    "Hasil scan AI kurang akurat",
    "Scan AI terlalu lama",
    "Ribet bagi item ke orangnya",
    "Bingung cara scan atau isi manual",
    "Susah pilih atau nambah teman",
  ],
  3: [
    "Susah nambah atau pilih metode pembayaran",
    "Metode pembayaran aku gak ada",
    "Bingung isi nama aktivitas",
  ],
  4: ["Hitungannya kurang tepat atau membingungkan", "Bingung cara bagiin rinciannya", "Gak mau simpan riwayat tagihan"],
};

export function DropOffSurveyBottomSheet({ isOpen, onComplete, step }: DropOffSurveyBottomSheetProps) {
  const user = useAuthStore((state) => state.user);
  const [rating, setRating] = useState(4);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [detail, setDetail] = useState("");
  const [detailError, setDetailError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reasons = [...(REASONS[step] ?? []), OTHER];
  const hasOther = selectedReasons.includes(OTHER);

  const toggleReason = (reason: string) => {
    haptic();
    setDetailError(undefined);
    setSelectedReasons((prev) => (prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]));
  };

  // Not while sending: onComplete goes back a page, and must run only once
  const handleSkip = () => {
    if (!isSubmitting) onComplete();
  };

  const handleSubmit = async () => {
    const note = detail.trim();
    if (hasOther && !note) {
      haptic("error");
      setDetailError("Tulis dulu alasannya");
      document.getElementById(DETAIL_ID)?.focus();
      return;
    }

    const parts = selectedReasons.filter((r) => r !== OTHER);
    const reviewText = [
      parts.join(", "),
      note && `${hasOther ? OTHER : "Detail tambahan"}: ${note}`,
    ]
      .filter(Boolean)
      .join(" | ");

    setIsSubmitting(true);
    try {
      await apiClient.request(API_ENDPOINTS.REVIEWS, {
        method: "POST",
        body: JSON.stringify({
          rating,
          name: user?.name || `User Drop-off Step ${step}`,
          review: `[Drop-off Survey Step ${step}] ${reviewText}`,
          contactPermission: false,
        }),
      });
      toast.success("Makasih, masukan kamu terkirim");
      onComplete();
    } catch (error) {
      console.error("Failed to submit drop-off survey:", error);
      haptic("error");
      toast.error("Masukan gagal dikirim, coba lagi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleSkip}
      title="Ada yang bikin bingung?"
      description="Ceritain kenapa kamu balik, biar bisa kami benerin."
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-12 border-slate-200 font-bold shadow-none"
            onClick={handleSkip}
            disabled={isSubmitting}
          >
            Lewati
          </Button>
          <Button
            className="h-12 font-bold"
            onClick={handleSubmit}
            disabled={selectedReasons.length === 0}
            loading={isSubmitting}
          >
            {isSubmitting ? "Mengirim..." : "Kirim masukan"}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <fieldset>
          <legend className="mb-2 px-1 text-sm font-bold text-foreground">
            Alasannya apa? <span className="text-xs font-normal text-muted-foreground">(boleh lebih dari satu)</span>
          </legend>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-md border border-slate-200/80">
            {reasons.map((reason) => (
              <label
                key={reason}
                className="flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-slate-50 active:bg-slate-100"
              >
                <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">{reason}</span>
                <Checkbox checked={selectedReasons.includes(reason)} onChange={() => toggleReason(reason)} />
              </label>
            ))}
          </div>
        </fieldset>

        <Field id={DETAIL_ID} label="Ceritain lebih detail" optional={!hasOther} error={detailError}>
          <textarea
            id={DETAIL_ID}
            value={detail}
            onChange={(e) => {
              setDetail(e.target.value);
              setDetailError(undefined);
            }}
            placeholder="Contoh: Tombol tambah temannya gak ketemu"
            {...fieldErrorProps(DETAIL_ID, detailError)}
            className={cn(
              "block min-h-20 w-full resize-none rounded-sm border border-primary/10 bg-white px-4 py-3 text-base font-medium transition-all placeholder:text-muted-foreground/60 focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10 sm:text-sm",
              detailError && "border-destructive",
            )}
          />
        </Field>

        <fieldset className="flex flex-col items-center text-center">
          <legend className="mx-auto mb-1 text-sm font-bold text-foreground">Sejauh ini, SplitBill gimana?</legend>
          <StarRating name="drop-off-rating" value={rating} onChange={setRating} />
        </fieldset>
      </div>
    </BottomSheet>
  );
}
