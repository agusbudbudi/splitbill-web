"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Briefcase, Camera, ChevronRight, PenLine, Users } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BucketEmojiPicker } from "@/components/split-later/BucketEmojiPicker";
import { BUCKET_TYPE_OPTIONS, MIN_PEOPLE } from "@/components/split-later/bucketOptions";
import { SplitLaterSections } from "@/components/split-later/SplitLaterPanel";
import { ParticipantsFormCard } from "@/components/splitbill/ParticipantsFormCard";
import { ReceiptImagePicker } from "@/components/splitbill/ReceiptImagePicker";
import { SavedBestiesSelection } from "@/components/splitbill/SavedBestiesSelection";
import { StepperV2 } from "@/components/splitbill/StepperV2";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { splitLaterLocalApi } from "@/lib/api/split-later";
import { useFriendStore } from "@/lib/stores/friendStore";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { useSplitLaterStore } from "@/store/useSplitLaterStore";

const STEPS = [
  { id: 1, label: "Kategori", icon: Briefcase },
  { id: 2, label: "Nama", icon: PenLine },
  { id: 3, label: "Teman", icon: Users },
  { id: 4, label: "Struk", icon: Camera },
];

const STEP_TITLES: Record<number, string> = {
  1: "Acaranya apa?",
  2: "Kasih nama",
  3: "Siapa aja yang ikut?",
  4: "Struk pertama",
};

const DEFAULT_CATEGORY = BUCKET_TYPE_OPTIONS[0];
const TITLE_INPUT_ID = "new-split-later-title";

export default function SplitLaterClientPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = parseInt(searchParams.get("step") || "0");

  const { createBucket, addReceipt } = useSplitLaterStore();
  const { friends, addFriend, trackFriendUsage, getFriendsInGroup } = useFriendStore();

  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState(false);
  const [emoji, setEmoji] = useState(DEFAULT_CATEGORY.emoji);
  const [participants, setParticipants] = useState<string[]>([]);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const goToStep = (next: number) => router.replace(`/split-later?step=${next}`);

  // Back on the list: the next wizard starts empty
  const [prevStep, setPrevStep] = useState(step);
  if (step !== prevStep) {
    setPrevStep(step);
    if (step === 0) {
      setCategory(DEFAULT_CATEGORY);
      setTitle("");
      setTitleError(false);
      setEmoji(DEFAULT_CATEGORY.emoji);
      setParticipants([]);
      setReceiptFile(null);
      setReceiptPreview(null);
      setIsSaving(false);
    }
  }

  // The answers live in memory, so a reload on a later step has lost them
  const hasLostAnswers = step > 2 && step <= 4 && !title.trim();
  useEffect(() => {
    if (hasLostAnswers) router.replace("/split-later?step=1");
  }, [hasLostAnswers, router]);

  // Release the previous photo whenever it's replaced or the page unmounts
  useEffect(() => {
    return () => {
      if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    };
  }, [receiptPreview]);

  const selectCategory = (option: (typeof BUCKET_TYPE_OPTIONS)[number]) => {
    haptic();
    setCategory(option);
    setEmoji(option.emoji);
    // Follow the category only while the name is still a suggested one
    if (!title.trim() || BUCKET_TYPE_OPTIONS.some((o) => o.label === title)) {
      setTitle(option.label);
      setTitleError(false);
    }
  };

  const toggleFriend = (name: string) => {
    haptic();
    setParticipants(participants.includes(name) ? participants.filter((p) => p !== name) : [...participants, name]);
  };

  const toggleGroup = (groupId: string) => {
    haptic();
    const names = getFriendsInGroup(groupId).map((m) => m.name);
    if (names.length > 0 && names.every((name) => participants.includes(name))) {
      setParticipants(participants.filter((p) => !names.includes(p)));
      return;
    }
    setParticipants([...participants, ...names.filter((name) => !participants.includes(name))]);
  };

  const syncFriend = (name: string) => {
    const existing = friends.find((f) => f.name.toLowerCase() === name.toLowerCase());
    if (existing) trackFriendUsage(existing.id);
    else addFriend({ name });
  };

  const handleReceiptFileSelect = (file: File) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Format fotonya belum didukung. Pakai JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Fotonya kegedean, maksimal 10 MB.");
      return;
    }
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let imageUrl = "";
      let photoFailed = false;
      if (receiptFile) {
        try {
          imageUrl = (await splitLaterLocalApi.uploadReceiptFile(receiptFile)).url;
        } catch (err) {
          console.error(err);
          photoFailed = true;
        }
      }

      const bucketId = await createBucket({
        title: title.trim(),
        emoji,
        bucketType: category.value,
        participants,
      });
      participants.forEach(syncFriend);

      // From here the Split Later exists: a failed photo must not lead to a
      // retry that creates it twice
      if (imageUrl) {
        try {
          await addReceipt({ bucketId, imageUrl, status: "pending" });
        } catch (err) {
          console.error(err);
          photoFailed = true;
        }
      }

      if (photoFailed) toast.error("Split Later dibuat, tapi fotonya gagal disimpan. Tambah lagi dari sini.");
      else toast.success("Split Later dibuat");

      // Stays in the saving state until the detail page takes over. Replace, so
      // going back from there doesn't land on a finished wizard.
      router.replace(`/split-later/${bucketId}`);
    } catch (err) {
      console.error(err);
      haptic("error");
      toast.error("Gagal membuat Split Later. Cek koneksi internet kamu, lalu coba lagi.");
      setIsSaving(false);
    }
  };

  const missingPeople = Math.max(0, MIN_PEOPLE - participants.length);

  const handleNext = () => {
    if (step === 1 && !title.trim()) setTitle(category.label);
    if (step === 2 && !title.trim()) {
      haptic("error");
      setTitleError(true);
      document.getElementById(TITLE_INPUT_ID)?.focus();
      return;
    }
    if (step === 3 && missingPeople > 0) {
      haptic("error");
      toast.error(`Tambah ${missingPeople} orang lagi, minimal ${MIN_PEOPLE} orang`);
      return;
    }
    haptic("medium");
    if (step === 4) handleSave();
    else goToStep(step + 1);
  };

  const handleBack = () => {
    if (isSaving) return;
    if (step > 1) goToStep(step - 1);
    else router.replace("/split-later");
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <SectionCard className="space-y-3 p-4">
            <div className="space-y-0.5 px-1">
              <h2 id="new-split-later-category" className="text-base font-bold text-foreground">
                Pilih kategori
              </h2>
              <p className="text-xs text-muted-foreground">Struknya dikumpulin di sini, split-nya belakangan.</p>
            </div>
            <div role="group" aria-labelledby="new-split-later-category" className="grid grid-cols-3 gap-2">
              {BUCKET_TYPE_OPTIONS.map((option) => {
                const isSelected = category.label === option.label;
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectCategory(option)}
                    className={cn(
                      "flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border px-2 py-3 text-center text-xs font-semibold leading-tight text-foreground transition-all active:scale-95",
                      isSelected ? "border-primary bg-primary/10" : "border-transparent bg-slate-50 hover:bg-slate-100",
                    )}
                  >
                    <span aria-hidden className="text-2xl">
                      {option.emoji}
                    </span>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </SectionCard>
        );
      case 2:
        return (
          <>
            <SectionCard className="space-y-2 p-4">
              <label htmlFor={TITLE_INPUT_ID} className="block px-1 text-sm font-bold text-foreground">
                Nama acara
              </label>
              <Input
                id={TITLE_INPUT_ID}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTitleError(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleNext();
                }}
                placeholder="Contoh: Liburan Bali"
                autoComplete="off"
                enterKeyHint="next"
                aria-invalid={titleError || undefined}
                aria-describedby={titleError ? `${TITLE_INPUT_ID}-error` : undefined}
                className={cn("h-12", titleError && "border-destructive")}
              />
              {titleError && (
                <p id={`${TITLE_INPUT_ID}-error`} role="alert" className="px-1 text-xs text-destructive">
                  Isi nama acaranya dulu
                </p>
              )}
            </SectionCard>

            <SectionCard className="space-y-3 p-4">
              <p id="new-split-later-emoji" className="px-1 text-sm font-bold text-foreground">
                Emoji
              </p>
              <BucketEmojiPicker
                value={emoji}
                onChange={(next) => {
                  haptic();
                  setEmoji(next);
                }}
                labelledBy="new-split-later-emoji"
              />
            </SectionCard>
          </>
        );
      case 3:
        return (
          <>
            <ParticipantsFormCard
              people={participants}
              onAdd={(name) => {
                haptic();
                setParticipants([...participants, name]);
              }}
              onDuplicate={(name) => toast.info(`${name} udah ada di daftar`)}
              onRemove={(name) => {
                haptic();
                setParticipants(participants.filter((p) => p !== name));
              }}
              minCount={MIN_PEOPLE}
              addLabel="Tambah teman"
              participantsLabel="Yang ikut"
            />
            <SavedBestiesSelection
              selectedNames={participants}
              onToggleFriend={toggleFriend}
              onToggleGroup={toggleGroup}
            />
          </>
        );
      case 4:
        return (
          <SectionCard className="space-y-4 p-4">
            <div className="space-y-0.5 px-1">
              <h2 className="text-base font-bold text-foreground">
                Tambah struk <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
              </h2>
              <p className="text-xs text-muted-foreground">Belum ada struknya? Bisa ditambah kapan aja nanti.</p>
            </div>
            <ReceiptImagePicker
              image={receiptPreview}
              onFileSelect={handleReceiptFileSelect}
              onRemove={() => {
                setReceiptFile(null);
                setReceiptPreview(null);
              }}
              isLoading={isSaving && !!receiptFile}
              loadingText="Menyimpan struk..."
            />
          </SectionCard>
        );
      default:
        return null;
    }
  };

  const nextLabel = () => {
    if (step === 1) return "Lanjut kasih nama";
    if (step === 2) return "Lanjut tambah teman";
    if (step === 3) return missingPeople > 0 ? `Tambah ${missingPeople} orang lagi` : "Lanjut ke struk";
    if (isSaving) return "Menyimpan...";
    return receiptFile ? "Buat Split Later" : "Buat tanpa struk";
  };

  if (step > 0 && step <= 4) {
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
                {renderStep()}
              </div>
            </FlatSectionsProvider>
          </main>
        </div>

        <div className="sticky bottom-0 z-50 mt-auto flex w-full justify-center">
          <div className="w-full max-w-[600px] bg-background px-4 pb-4 pb-safe max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white max-sm:pt-3">
            <Button
              type="button"
              // Quieter while people are missing, or while the camera button is the main action
              variant={(step === 3 && missingPeople > 0) || (step === 4 && !receiptFile) ? "secondary" : "default"}
              onClick={handleNext}
              loading={isSaving}
              className="h-14 w-full text-base font-bold"
            >
              {nextLabel()}
              {step < 4 && <ChevronRight className="ml-2 h-5 w-5" aria-hidden />}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <Header title="Split Later" showBackButton />
      <main className={cn("w-full max-w-[600px] flex-1 px-4 pb-8 pt-4 max-sm:pt-0", FLAT_BACKDROP)}>
        <h1 className="sr-only">Split Later</h1>
        <SplitLaterSections basePath="/split-later" />
      </main>
      <Footer />
    </div>
  );
}
