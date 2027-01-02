"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { DatePicker, addMonthsValue, toDateValue } from "@/components/ui/DatePicker";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ParticipantsFormCard } from "@/components/splitbill/ParticipantsFormCard";
import { SavedBestiesSelection } from "@/components/splitbill/SavedBestiesSelection";
import { useFriendStore } from "@/lib/stores/friendStore";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { useSharedGoalsStore } from "@/store/useSharedGoalsStore";

interface GoalFormBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  editGoalId?: string | null;
  onDone?: () => void;
}

type Tab = "detail" | "members";
type Errors = { name?: string; target?: string };

const MIN_MEMBERS = 1;

/**
 * Create or edit a shared goal. Same shape as the Split Later edit sheet:
 * full screen, Detail / Anggota tabs, flat sections, and the global
 * add-friend card for members.
 */
export const GoalFormBottomSheet = ({ isOpen, onClose, editGoalId, onDone }: GoalFormBottomSheetProps) => {
  const { addGoal, updateGoal, goals } = useSharedGoalsStore();
  const { friends, addFriend, trackFriendUsage, getFriendsInGroup } = useFriendStore();
  const editing = editGoalId ? goals.find((g) => g.id === editGoalId) : undefined;

  const [tab, setTab] = useState<Tab>("detail");
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState(0);
  const [deadline, setDeadline] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});

  // Start from the saved goal (or blank) every time the sheet opens
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setTab("detail");
      setName(editing?.name ?? "");
      setTargetAmount(editing?.targetAmount ?? 0);
      setDeadline(editing?.deadline ? editing.deadline.split("T")[0] : "");
      setMembers(editing?.members ?? []);
      setErrors({});
    }
  }

  const syncFriend = (friendName: string) => {
    const existing = friends.find((f) => f.name.toLowerCase() === friendName.toLowerCase());
    if (existing) trackFriendUsage(existing.id);
    else addFriend({ name: friendName });
  };

  const toggleFriend = (friendName: string) =>
    setMembers(members.includes(friendName) ? members.filter((m) => m !== friendName) : [...members, friendName]);

  const toggleGroup = (groupId: string) => {
    const names = getFriendsInGroup(groupId).map((m) => m.name);
    if (names.length > 0 && names.every((n) => members.includes(n))) {
      setMembers(members.filter((m) => !names.includes(m)));
      return;
    }
    setMembers([...members, ...names.filter((n) => !members.includes(n))]);
  };

  const handleSave = () => {
    const next: Errors = {};
    if (!name.trim()) next.name = "Isi nama goal-nya dulu";
    if (targetAmount <= 0) next.target = "Isi target nominalnya";
    setErrors(next);
    if (next.name || next.target) {
      haptic("error");
      setTab("detail");
      return;
    }
    if (members.length < MIN_MEMBERS) {
      haptic("error");
      setTab("members");
      toast.error("Tambah minimal 1 anggota, biasanya kamu sendiri");
      return;
    }

    const goalData = {
      name: name.trim(),
      targetAmount,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
      members,
    };

    if (editGoalId) {
      updateGoal(editGoalId, goalData);
      toast.success("Perubahan tersimpan");
    } else {
      addGoal(goalData);
      toast.success("Goal dibuat");
    }
    members.filter((m) => !editing?.members.includes(m)).forEach(syncFriend);
    haptic("medium");

    onDone?.();
    onClose();
  };

  const tabs = [
    { id: "detail", label: "Detail" },
    { id: "members", label: members.length > 0 ? `Anggota (${members.length})` : "Anggota" },
  ];

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={editGoalId ? "Ubah goal" : "Buat goal"}
      fullScreen
      subHeader={
        <SegmentedControl options={tabs} activeId={tab} onChange={(id) => setTab(id as Tab)} className="px-4" />
      }
      footer={
        <Button type="button" onClick={handleSave} className="h-12 w-full font-bold shadow-none">
          {editGoalId ? "Simpan perubahan" : "Buat goal"}
        </Button>
      }
    >
      <FlatSectionsProvider>
        {/* The gray backdrop fills the sheet's own p-4 on phones */}
        <div className={cn("max-sm:-m-4 max-sm:min-h-[calc(100%+2rem)] max-sm:px-4 max-sm:pb-4", FLAT_BACKDROP)}>
          {tab === "detail" ? (
            <div className={cn("space-y-4", FLAT_GAP)}>
              <SectionCard className="p-4">
                <Field id="goal-name" label="Nama goal" error={errors.name}>
                  <Input
                    id="goal-name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((er) => ({ ...er, name: undefined }));
                    }}
                    placeholder="Contoh: Liburan Bali"
                    autoComplete="off"
                    enterKeyHint="next"
                    className={cn("h-12", errors.name && "border-destructive")}
                    {...fieldErrorProps("goal-name", errors.name)}
                  />
                </Field>
              </SectionCard>

              <SectionCard className="p-4">
                <Field id="goal-target" label="Target nominal" error={errors.target}>
                  <CurrencyInput
                    id="goal-target"
                    value={targetAmount}
                    onChange={(val) => {
                      setTargetAmount(val || 0);
                      setErrors((er) => ({ ...er, target: undefined }));
                    }}
                    placeholder="Rp 0"
                    inputMode="numeric"
                    enterKeyHint="next"
                    autoComplete="off"
                    className={cn("font-bold", errors.target && "border-destructive")}
                    {...fieldErrorProps("goal-target", errors.target)}
                  />
                </Field>
              </SectionCard>

              <SectionCard className="p-4">
                <Field
                  id="goal-deadline"
                  label="Tenggat"
                  optional
                  hint="Dipakai buat hitung berapa yang perlu disetor tiap bulan."
                >
                  <DatePicker
                    id="goal-deadline"
                    value={deadline}
                    onChange={setDeadline}
                    title="Tenggat"
                    placeholder="Pilih tenggat"
                    min={toDateValue(new Date())}
                    clearable
                    presets={[
                      { label: "1 bulan lagi", value: addMonthsValue(1) },
                      { label: "3 bulan lagi", value: addMonthsValue(3) },
                      { label: "6 bulan lagi", value: addMonthsValue(6) },
                      { label: "1 tahun lagi", value: addMonthsValue(12) },
                    ]}
                  />
                </Field>
              </SectionCard>
            </div>
          ) : (
            <div className={cn("space-y-4", FLAT_GAP)}>
              <ParticipantsFormCard
                people={members}
                onAdd={(n) => setMembers([...members, n])}
                onDuplicate={(n) => toast.info(`${n} udah ada di daftar`)}
                onRemove={(n) => setMembers(members.filter((m) => m !== n))}
                minCount={MIN_MEMBERS}
                addLabel="Tambah anggota"
                participantsLabel="Yang ikut nabung"
              />
              <SavedBestiesSelection
                selectedNames={members}
                onToggleFriend={toggleFriend}
                onToggleGroup={toggleGroup}
                context="goal"
              />
            </div>
          )}
        </div>
      </FlatSectionsProvider>
    </BottomSheet>
  );
};
