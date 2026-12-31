"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ParticipantsFormCard } from "@/components/splitbill/ParticipantsFormCard";
import { SavedBestiesSelection } from "@/components/splitbill/SavedBestiesSelection";
import { useFriendStore } from "@/lib/stores/friendStore";
import { cn } from "@/lib/utils";
import { BucketEmojiPicker } from "./BucketEmojiPicker";
import { BUCKET_TYPE_OPTIONS, MIN_PEOPLE } from "./bucketOptions";
import { useSplitLaterStore, type BucketType, type SplitLaterBucket } from "@/store/useSplitLaterStore";

/** Several categories share a type, so the emoji tells them apart. */
const findCategoryLabel = (type: BucketType, emoji: string) => {
  const sameType = BUCKET_TYPE_OPTIONS.filter((opt) => opt.value === type);
  const match = sameType.find((opt) => opt.emoji === emoji);
  // "Lainnya" is the last of the "other" group; the rest fall back to their first
  return (match ?? (type === "other" ? sameType[sameType.length - 1] : sameType[0]))?.label ?? "Lainnya";
};

const TITLE_INPUT_ID = "split-later-title";

export type BucketFormTab = "detail" | "friends";

interface BucketFormBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  bucket: SplitLaterBucket;
  /** Which tab to land on each time the sheet opens. */
  initialTab?: BucketFormTab;
}

export const BucketFormBottomSheet = ({
  isOpen,
  onClose,
  bucket,
  initialTab = "detail",
}: BucketFormBottomSheetProps) => {
  const updateBucket = useSplitLaterStore((state) => state.updateBucket);
  const { friends, addFriend, trackFriendUsage, getFriendsInGroup } = useFriendStore();

  const [tab, setTab] = useState<BucketFormTab>(initialTab);
  const [title, setTitle] = useState(bucket.title);
  const [emoji, setEmoji] = useState(bucket.emoji);
  const [category, setCategory] = useState(() => findCategoryLabel(bucket.bucketType, bucket.emoji));
  const [participants, setParticipants] = useState(bucket.participants);
  const [titleError, setTitleError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Start from the saved values every time the sheet opens
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setTab(initialTab);
      setTitle(bucket.title);
      setEmoji(bucket.emoji);
      setCategory(findCategoryLabel(bucket.bucketType, bucket.emoji));
      setParticipants(bucket.participants);
      setTitleError(false);
    }
  }

  const syncFriend = (name: string) => {
    const existing = friends.find((f) => f.name.toLowerCase() === name.toLowerCase());
    if (existing) trackFriendUsage(existing.id);
    else addFriend({ name });
  };

  const participantsChanged =
    participants.length !== bucket.participants.length ||
    participants.some((name) => !bucket.participants.includes(name));

  const handleSave = async () => {
    if (!title.trim()) {
      setTab("detail");
      setTitleError(true);
      return;
    }
    // A quick photo starts without friends: renaming it shouldn't require adding them
    if (participants.length < MIN_PEOPLE && (participantsChanged || initialTab === "friends")) {
      setTab("friends");
      toast.error(`Tambah ${MIN_PEOPLE - participants.length} orang lagi, minimal ${MIN_PEOPLE} orang`);
      return;
    }

    setIsSaving(true);
    try {
      await updateBucket(bucket.id, {
        title: title.trim(),
        emoji,
        bucketType: BUCKET_TYPE_OPTIONS.find((opt) => opt.label === category)?.value ?? bucket.bucketType,
        participants,
      });
      participants.filter((name) => !bucket.participants.includes(name)).forEach(syncFriend);
      toast.success("Perubahan tersimpan");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menyimpan, coba lagi");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleFriend = (name: string) =>
    setParticipants(participants.includes(name) ? participants.filter((p) => p !== name) : [...participants, name]);

  const toggleGroup = (groupId: string) => {
    const names = getFriendsInGroup(groupId).map((m) => m.name);
    if (names.length > 0 && names.every((name) => participants.includes(name))) {
      setParticipants(participants.filter((p) => !names.includes(p)));
      return;
    }
    setParticipants([...participants, ...names.filter((name) => !participants.includes(name))]);
  };

  const tabs = [
    { id: "detail", label: "Detail" },
    { id: "friends", label: participants.length > 0 ? `Teman (${participants.length})` : "Teman" },
  ];

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Split Later"
      fullScreen
      subHeader={
        <SegmentedControl
          options={tabs}
          activeId={tab}
          onChange={(id) => setTab(id as BucketFormTab)}
          className="px-4"
        />
      }
      footer={
        <Button
          type="button"
          onClick={handleSave}
          loading={isSaving}
          disabled={isSaving}
          className="h-12 w-full font-bold shadow-none"
        >
          {isSaving ? "Menyimpan..." : "Simpan perubahan"}
        </Button>
      }
    >
      <FlatSectionsProvider>
        {/* The gray backdrop fills the sheet's own p-4 on phones */}
        <div className={cn("max-sm:-m-4 max-sm:min-h-[calc(100%+2rem)] max-sm:px-4 max-sm:pb-4", FLAT_BACKDROP)}>
          {tab === "detail" ? (
            <div className={cn("space-y-4", FLAT_GAP)}>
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
                    if (e.key === "Enter" && !isSaving) handleSave();
                  }}
                  placeholder="Contoh: Liburan Bali"
                  autoComplete="off"
                  enterKeyHint="done"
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
                <p id="split-later-category" className="px-1 text-sm font-bold text-foreground">
                  Kategori
                </p>
                <div role="group" aria-labelledby="split-later-category" className="flex flex-wrap gap-x-2 gap-y-3">
                  {BUCKET_TYPE_OPTIONS.map((opt) => {
                    const isSelected = category === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setCategory(opt.label);
                          setEmoji(opt.emoji);
                        }}
                        className={cn(
                          "relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all after:absolute after:-inset-x-1 after:-inset-y-1.5 after:content-[''] active:scale-95",
                          isSelected
                            ? "border-primary bg-primary text-white"
                            : "border-slate-200 bg-white text-foreground hover:bg-slate-50",
                        )}
                      >
                        <span aria-hidden>{opt.emoji}</span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </SectionCard>

              <SectionCard className="space-y-3 p-4">
                <p id="split-later-emoji" className="px-1 text-sm font-bold text-foreground">
                  Emoji
                </p>
                <BucketEmojiPicker value={emoji} onChange={setEmoji} labelledBy="split-later-emoji" />
              </SectionCard>
            </div>
          ) : (
            <div className={cn("space-y-4", FLAT_GAP)}>
              <ParticipantsFormCard
                people={participants}
                onAdd={(name) => setParticipants([...participants, name])}
                onDuplicate={(name) => toast.info(`${name} udah ada di daftar`)}
                onRemove={(name) => setParticipants(participants.filter((p) => p !== name))}
                addLabel="Tambah teman"
                participantsLabel="Yang ikut"
              />
              <SavedBestiesSelection
                selectedNames={participants}
                onToggleFriend={toggleFriend}
                onToggleGroup={toggleGroup}
              />
            </div>
          )}
        </div>
      </FlatSectionsProvider>
    </BottomSheet>
  );
};
