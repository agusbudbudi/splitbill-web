"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { GiftMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { RatingSpot } from "@/components/illustrations/spot/RatingSpot";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { SectionNavRow } from "@/components/ui/SectionNavRow";
import { useReview } from "@/hooks/useReview";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

const RATING_LABELS = ["Kecewa", "Kurang", "Lumayan", "Suka", "Suka banget"];

const FIELD_ID = { review: "review-text", name: "review-name", email: "review-email", phone: "review-phone" };
type FieldErrors = Partial<Record<"review" | "email" | "phone", string>>;

/** "+62 812-3456-7890" -> "6281234567890" */
const cleanPhone = (value: string) => value.replace(/[\s()+.-]/g, "");

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block px-1 text-sm font-bold text-foreground">
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground"> (opsional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="px-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

const errorProps = (id: string, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function ReviewForm() {
  const router = useRouter();
  const { submitReview, isSubmitting, remainingCooldown, isInCooldown } = useReview();
  const { user, isAuthenticated, getCurrentUser } = useAuthStore();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  // null until typed in: shows the account's value, and can still be cleared
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [review, setReview] = useState("");
  const [contactPermission, setContactPermission] = useState(false);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hasEarnedReward, setHasEarnedReward] = useState(false);

  const account = isAuthenticated ? user : null;
  const name = nameInput ?? account?.name ?? "";
  const email = emailInput ?? account?.email ?? "";
  const shownRating = hoverRating || rating;

  const clearError = (field: keyof FieldErrors) => setErrors((prev) => ({ ...prev, [field]: undefined }));

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!review.trim()) next.review = "Tulis ulasannya dulu";
    if (contactPermission) {
      if (!email.trim()) next.email = "Isi email kamu dulu";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Emailnya belum lengkap. Contoh: nama@gmail.com";
      if (!phone.trim()) next.phone = "Isi nomor WhatsApp kamu dulu";
      else if (!/^(08|62)[0-9]{8,13}$/.test(cleanPhone(phone))) next.phone = "Nomornya diawali 08 atau 62. Contoh: 081234567890";
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isInCooldown) return;

    const found = validate();
    setErrors(found);
    const firstInvalid = (["review", "email", "phone"] as const).find((field) => found[field]);
    if (firstInvalid) {
      haptic("error");
      document.getElementById(FIELD_ID[firstInvalid])?.focus();
      return;
    }

    try {
      const result = await submitReview({
        rating,
        name: name.trim() || "Anonim",
        review: review.trim(),
        contactPermission,
        email: contactPermission ? email.trim() : null,
        phone: contactPermission ? cleanPhone(phone) : null,
      });
      haptic("medium");
      setHasEarnedReward(!!result.rewardEarned);
      setReview("");
      window.scrollTo(0, 0);
    } catch (error) {
      haptic("error");
      toast.error(error instanceof Error ? error.message : "Ulasan gagal dikirim, coba lagi");
      return;
    }

    // Updates the scan quota. The review is already in, so a failure here stays quiet.
    if (isAuthenticated) getCurrentUser().catch((err) => console.error(err));
  };

  // Right after sending, and when coming back within the hour
  if (isInCooldown) {
    return (
      <main className={cn("w-full max-w-[600px] flex-1 px-4 pb-8 pt-4 max-sm:pt-0", FLAT_BACKDROP)}>
        <FlatSectionsProvider>
          <SectionCard className="flex flex-col items-center px-6 py-10 text-center">
            <RatingSpot className="mb-2 h-32 w-32 animate-pop-in motion-reduce:animate-none" />
            <h1 className="text-xl font-bold text-foreground">Makasih, ulasan kamu terkirim</h1>
            <p className="mt-1 max-w-[300px] text-balance text-sm text-muted-foreground">
              {hasEarnedReward
                ? "Bonus 5 kuota scan AI udah masuk ke akun kamu."
                : "Masukan kamu kami pakai buat bikin SplitBill lebih enak dipakai."}
            </p>
            <div className="mt-6 flex w-full max-w-[300px] flex-col gap-2">
              <Button onClick={() => router.push("/split-bill")} className="h-12 w-full font-bold">
                Buat split bill
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push(isAuthenticated ? "/member" : "/")}
                className="h-12 w-full border-slate-200 font-bold shadow-none"
              >
                Ke beranda
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Mau nambahin? Bisa kirim lagi dalam {Math.ceil(remainingCooldown / 60_000)} menit.
            </p>
          </SectionCard>
        </FlatSectionsProvider>
      </main>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full flex-1 flex-col items-center">
      <main className={cn("w-full max-w-[600px] flex-1 px-4 pb-8 pt-4 max-sm:pt-0", FLAT_BACKDROP)}>
        <h1 className="sr-only">Ulasan dan masukan</h1>
        <FlatSectionsProvider>
          <div className={cn("space-y-4", FLAT_GAP)}>
            {!isAuthenticated && (
              <SectionNavRow
                href="/login?redirect=/review"
                icon={<GiftMiniIcon className="h-9 w-9 shrink-0" hue="amber" />}
                title="Masuk, dapat 5 kuota scan AI"
                description="Bonusnya masuk setelah ulasan pertama kamu terkirim."
              />
            )}

            <SectionCard className="overflow-hidden">
              {account && !account.hasClaimedReviewReward && (
                <div className="flex items-center gap-3 bg-gradient-to-r from-amber-100 via-amber-50 to-orange-50 px-4 py-3">
                  <GiftMiniIcon className="h-8 w-8 shrink-0" hue="amber" />
                  <p className="min-w-0 flex-1 text-sm font-bold leading-snug text-amber-950">
                    Kirim ulasan pertama, dapat 5 kuota scan AI
                  </p>
                </div>
              )}

              <fieldset className="flex flex-col items-center px-4 pb-5 pt-5 text-center">
                <legend className="sr-only">Rating</legend>
                <RatingSpot className="h-24 w-24" />
                <h2 className="mt-1 text-base font-bold text-foreground">Gimana pengalaman kamu pakai SplitBill?</h2>
                <div className="mt-3 flex" onMouseLeave={() => setHoverRating(0)}>
                  {RATING_LABELS.map((label, i) => {
                    const star = i + 1;
                    return (
                      <label
                        key={star}
                        onMouseEnter={() => setHoverRating(star)}
                        className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-95 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary motion-reduce:transition-none"
                      >
                        <input
                          type="radio"
                          name="rating"
                          value={star}
                          checked={rating === star}
                          onChange={() => {
                            haptic();
                            setRating(star);
                          }}
                          aria-label={`${star} bintang, ${label}`}
                          className="sr-only"
                        />
                        <Star
                          aria-hidden
                          className={cn(
                            "h-9 w-9 transition-colors",
                            shownRating >= star ? "fill-amber-400 text-amber-400" : "fill-slate-100 text-slate-300",
                          )}
                        />
                      </label>
                    );
                  })}
                </div>
                <p aria-hidden className="mt-1 text-sm font-semibold text-foreground">
                  {RATING_LABELS[shownRating - 1]}
                </p>
              </fieldset>
            </SectionCard>

            <SectionCard className="space-y-4 p-4">
              <Field id={FIELD_ID.review} label="Ulasan dan masukan" error={errors.review}>
                <textarea
                  id={FIELD_ID.review}
                  value={review}
                  onChange={(e) => {
                    setReview(e.target.value);
                    clearError("review");
                  }}
                  placeholder="Contoh: Scan struknya cepat, tapi pengen bisa edit nama item"
                  {...errorProps(FIELD_ID.review, errors.review)}
                  className={cn(
                    "block min-h-[120px] w-full resize-none rounded-sm border border-primary/10 bg-white px-4 py-3 text-base font-medium transition-all placeholder:text-muted-foreground/60 focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10 sm:text-sm",
                    errors.review && "border-destructive",
                  )}
                />
              </Field>

              <Field id={FIELD_ID.name} label="Nama" optional>
                <Input
                  id={FIELD_ID.name}
                  value={name}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Kosongkan kalau mau anonim"
                  autoComplete="name"
                />
              </Field>
            </SectionCard>

            <SectionCard className="p-4">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 px-1">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-foreground">Boleh kami hubungi?</span>
                  <span className="block text-xs text-muted-foreground">Kalau kami perlu tanya soal masukan kamu.</span>
                </span>
                <Checkbox
                  checked={contactPermission}
                  onChange={(e) => {
                    haptic();
                    setContactPermission(e.target.checked);
                  }}
                />
              </label>

              {contactPermission && (
                <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                  <Field id={FIELD_ID.email} label="Email" error={errors.email}>
                    <Input
                      id={FIELD_ID.email}
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        clearError("email");
                      }}
                      placeholder="Contoh: nama@gmail.com"
                      autoComplete="email"
                      {...errorProps(FIELD_ID.email, errors.email)}
                      className={cn(errors.email && "border-destructive")}
                    />
                  </Field>
                  <Field id={FIELD_ID.phone} label="Nomor WhatsApp" error={errors.phone}>
                    <Input
                      id={FIELD_ID.phone}
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearError("phone");
                      }}
                      placeholder="Contoh: 081234567890"
                      autoComplete="tel"
                      {...errorProps(FIELD_ID.phone, errors.phone)}
                      className={cn(errors.phone && "border-destructive")}
                    />
                  </Field>
                </div>
              )}
            </SectionCard>
          </div>
        </FlatSectionsProvider>
      </main>

      <div className="sticky bottom-0 z-50 mt-auto flex w-full justify-center">
        <div className="w-full max-w-[600px] bg-background px-4 pb-4 pb-safe max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white max-sm:pt-3">
          <Button type="submit" loading={isSubmitting} className="h-14 w-full text-base font-bold">
            {isSubmitting ? "Mengirim..." : "Kirim ulasan"}
          </Button>
        </div>
      </div>
    </form>
  );
}
