"use client";

import React, { useState, useRef, useLayoutEffect } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Info, Check, Search, Plus, Pencil, Trash2 } from "lucide-react";
import { useFriendStore } from "@/lib/stores/friendStore";
import { cn, getFriendAvatarUrl } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { useFlatSections } from "@/components/ui/SectionCard";
import { FriendsMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { FriendForm } from "@/components/profile/friends/FriendForm";
import { GroupForm } from "@/components/profile/friends/GroupForm";
import { trackSocial } from "@/lib/gtag";
import { toast } from "sonner";

interface SavedBestiesSelectionProps {
  selectedNames: string[];
  onToggleFriend: (friendName: string, friendId?: string) => void;
  onToggleGroup: (groupId: string) => void;
  /** What the friends are being added to, for the hint text. */
  context?: string;
}

export const SavedBestiesSelection = ({
  selectedNames,
  onToggleFriend,
  onToggleGroup,
  context = "split bill",
}: SavedBestiesSelectionProps) => {
  const { friends, groups, getFriendsInGroup, removeFriend, removeGroup } = useFriendStore();

  // Manage mode replaces the old /member/friends page: rename/delete friends,
  // create/edit/delete circles, right where they're used.
  const [isManaging, setIsManaging] = useState(false);
  const [friendFormId, setFriendFormId] = useState<string | null | undefined>(undefined); // undefined = closed
  const [groupFormId, setGroupFormId] = useState<string | null | undefined>(undefined); // null = new circle
  const [pendingDelete, setPendingDelete] = useState<{ kind: "friend" | "group"; id: string; name: string } | null>(null);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "friend") {
      removeFriend(pendingDelete.id);
      trackSocial.manage("delete_friend");
    } else {
      removeGroup(pendingDelete.id);
      trackSocial.manage("delete_group");
    }
    toast.success(`${pendingDelete.name} dihapus dari ${pendingDelete.kind === "friend" ? "teman tersimpan" : "circle"}`);
    setPendingDelete(null);
  };

  const flat = useFlatSections();
  const [isSavedExpanded, setIsSavedExpanded] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const itemsToShow = 6;

  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  const sortedFriends = [...friends].sort((a, b) => {
    const countA = a.useCount ?? 0;
    const countB = b.useCount ?? 0;
    if (countB !== countA) return countB - countA;
    const dateA = a.lastUsedAt ? new Date(a.lastUsedAt).getTime() : 0;
    const dateB = b.lastUsedAt ? new Date(b.lastUsedAt).getTime() : 0;
    return dateB - dateA;
  });

  const searchedFriends = search.trim()
    ? sortedFriends.filter((f) =>
      f.name.toLowerCase().includes(search.trim().toLowerCase()),
    )
    : sortedFriends;

  const displayedFriends = isExpanded
    ? searchedFriends
    : searchedFriends.slice(0, itemsToShow);

  const groupsWithMembers = groups.filter(
    (g) => getFriendsInGroup(g.id).length > 0,
  );
  // Managing shows every circle, even empty ones, so they can be fixed or removed
  const visibleGroups = isManaging ? groups : groupsWithMembers;

  // Any circle (even an empty one) keeps the panel, so it can still be managed
  const hasSavedItems = friends.length > 0 || groups.length > 0;

  // Friends can arrive after mount, when the panel isn't rendered yet and the
  // ref is empty, so measuring has to start once the section appears.
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const update = () => setContentHeight(el.scrollHeight);
    update();
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(el);
    return () => resizeObserver.disconnect();
  }, [hasSavedItems]);

  if (!hasSavedItems) return null;

  return (
    <div
      className={cn(
        "rounded-sm border bg-white transition-all overflow-hidden",
        isSavedExpanded ? "border-primary/20" : "border-primary/10",
        flat && "max-sm:-mx-4 max-sm:rounded-none max-sm:border-0",
      )}
    >
      <button
        type="button"
        onClick={() => setIsSavedExpanded(!isSavedExpanded)}
        className="w-full flex items-center justify-between p-4 transition-all active:scale-[0.99] cursor-pointer hover:bg-primary/5"
      >
        <div className="flex items-center gap-3">
          <FriendsMiniIcon className="h-9 w-9" hue="blue" />
          <div className="text-left">
            <p className="text-sm font-bold">Teman tersimpan</p>
            <p className="text-xs text-muted-foreground">
              {friends.length} teman · {groupsWithMembers.length} circle
            </p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isSavedExpanded ? 180 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
        >
          <ChevronDown className="w-5 h-5 text-primary/40" />
        </motion.div>
      </button>

      <motion.div
        initial={false}
        animate={{ height: isSavedExpanded ? contentHeight : 0 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        className="overflow-hidden"
      >
        <div ref={contentRef}>
          <div className="space-y-6 p-4 border-t border-primary/10">
            <div className="flex items-center gap-2 px-1">
              <Info className="w-3.5 h-3.5 text-primary/60 shrink-0" />
              <p className="flex-1 text-[11px] text-muted-foreground">
                {isManaging
                  ? `Edit atau hapus teman dan circle. ${context.charAt(0).toUpperCase()}${context.slice(1)} yang lagi kamu isi gak berubah.`
                  : `Tap circle atau nama teman buat langsung ikutkan ke ${context}.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!isManaging) trackSocial.manage("open");
                  setIsManaging(!isManaging);
                }}
                className={cn(
                  "shrink-0 rounded-sm px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                  isManaging ? "bg-primary text-white" : "text-primary hover:bg-primary/5",
                )}
              >
                {isManaging ? "Selesai" : "Kelola"}
              </button>
            </div>

            {/* Circle Section */}
            {(visibleGroups.length > 0 || isManaging) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 px-1">
                  <label className="text-xs font-bold text-muted-foreground block">
                    Circle
                  </label>
                  {isManaging && (
                    <button
                      type="button"
                      onClick={() => setGroupFormId(null)}
                      className="flex items-center gap-1 text-xs font-bold text-primary cursor-pointer hover:underline underline-offset-2"
                    >
                      <Plus className="h-3.5 w-3.5" /> Buat circle
                    </button>
                  )}
                </div>
                {isManaging && visibleGroups.length === 0 && (
                  <p className="px-1 text-xs text-muted-foreground">
                    Belum ada circle. Kelompokkan teman yang sering bareng biar sekali tap langsung masuk semua.
                  </p>
                )}
                <div className="flex items-stretch gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {visibleGroups.map((group) => {
                    const members = getFriendsInGroup(group.id);
                    const allMembersAdded =
                      members.length > 0 &&
                      members.every((m) => selectedNames.includes(m.name));
                    if (isManaging) {
                      return (
                        <div
                          key={group.id}
                          className="flex w-[150px] shrink-0 flex-col gap-2 rounded-sm border border-primary/10 bg-white p-3 shadow-soft"
                        >
                          <p className="truncate text-xs font-bold text-foreground">{group.name}</p>
                          <p className="text-[11px] text-muted-foreground">{members.length} anggota</p>
                          <div className="mt-auto flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setGroupFormId(group.id)}
                              aria-label={`Edit circle ${group.name}`}
                              className="flex h-8 flex-1 items-center justify-center rounded-sm border border-primary/15 text-primary hover:bg-primary/5 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete({ kind: "group", id: group.id, name: group.name })}
                              aria-label={`Hapus circle ${group.name}`}
                              className="flex h-8 flex-1 items-center justify-center rounded-sm border border-destructive/20 text-destructive hover:bg-destructive/5 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div key={group.id} className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleGroup(group.id)}
                          className={cn(
                            "flex flex-col p-3 rounded-sm border transition-all active:scale-95 w-[130px] text-left gap-2 h-full cursor-pointer",
                            allMembersAdded
                              ? "bg-primary/10 border-primary shadow-soft"
                              : "bg-white border-primary/5 shadow-soft",
                          )}
                        >
                          <p
                            className={cn(
                              "text-xs font-bold truncate",
                              allMembersAdded ? "text-primary" : "text-foreground",
                            )}
                          >
                            {group.name}
                          </p>
                          <div className="flex -space-x-2">
                            {members.slice(0, 3).map((m) => (
                              <img
                                key={m.id}
                                src={getFriendAvatarUrl(m.name)}
                                alt={m.name}
                                className="w-6 h-6 rounded-full border-2 border-white bg-white"
                              />
                            ))}
                            {members.length > 3 && (
                              <div className="w-6 h-6 rounded-full bg-primary/10 border-2 border-white flex items-center justify-center text-[8px] font-bold text-primary">
                                +{members.length - 3}
                              </div>
                            )}
                          </div>
                        </button>
                        {allMembersAdded && (
                          <div className="absolute top-1 right-1 bg-primary text-white rounded-full p-0.5 border-2 border-white shadow-soft animate-in zoom-in-50 duration-200">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Teman Tersimpan Section */}
            {(friends.length > 0 || isManaging) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 px-1">
                  <label className="text-xs font-bold text-muted-foreground block">
                    Teman tersimpan
                  </label>
                  {isManaging && (
                    <button
                      type="button"
                      onClick={() => setFriendFormId(null)}
                      className="flex items-center gap-1 text-xs font-bold text-primary cursor-pointer hover:underline underline-offset-2"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah teman
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/50 z-10" />
                  <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari teman tersimpan..."
                    className="h-12 pl-9 pr-3"
                  />
                </div>

                <div className="divide-y divide-primary/5 rounded-sm border border-primary/5 overflow-hidden">
                  {displayedFriends.length === 0 ? (
                    <p className="px-3 py-3 text-xs text-muted-foreground text-center">
                      Tidak ada teman ditemukan.
                    </p>
                  ) : (
                    displayedFriends.map((friend) => {
                      const isSelected = selectedNames.includes(friend.name);
                      if (isManaging) {
                        return (
                          <div key={friend.id} className="flex items-center gap-3 bg-white px-3 py-2.5">
                            <img
                              src={getFriendAvatarUrl(friend.name)}
                              alt=""
                              className="w-10 h-10 rounded-full bg-white shrink-0"
                            />
                            <span className="flex-1 min-w-0">
                              <span className="block truncate text-sm font-bold text-foreground">{friend.name}</span>
                              {isSelected && (
                                <span className="block text-[11px] text-muted-foreground">Lagi ikut bill ini, nama gak bisa diganti</span>
                              )}
                            </span>
                            {/* Renaming someone already in the bill would leave the old name in
                                the bill and make the row look unselected (selection is by name) */}
                            <button
                              type="button"
                              onClick={() => setFriendFormId(friend.id)}
                              disabled={isSelected}
                              aria-label={`Edit ${friend.name}`}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary/5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete({ kind: "friend", id: friend.id, name: friend.name })}
                              aria-label={`Hapus ${friend.name}`}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-destructive hover:bg-destructive/5 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      }
                      return (
                        <button
                          key={friend.id}
                          type="button"
                          onClick={() => onToggleFriend(friend.name, friend.id)}
                          aria-pressed={isSelected}
                          aria-label={isSelected ? `Batal ikutkan ${friend.name}` : `Tambah ${friend.name}`}
                          className="w-full flex items-center gap-3 px-3 py-2.5 bg-white hover:bg-primary/5 active:bg-primary/10 transition-colors cursor-pointer"
                        >
                          <img
                            src={getFriendAvatarUrl(friend.name)}
                            alt={friend.name}
                            className="w-10 h-10 rounded-full bg-white shrink-0"
                          />
                          <span className="flex-1 text-left text-sm font-bold text-foreground truncate">
                            {friend.name}
                          </span>
                          {/* Contact-picker style: outlined + to add, solid tick once in (tap again to remove) */}
                          <span
                            aria-hidden
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors",
                              isSelected
                                ? "border-primary bg-primary text-white animate-in zoom-in-75 duration-150"
                                : "border-primary/40 text-primary",
                            )}
                          >
                            {isSelected ? (
                              <Check className="h-4 w-4" strokeWidth={3} />
                            ) : (
                              <Plus className="h-4 w-4" strokeWidth={2.5} />
                            )}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {searchedFriends.length > itemsToShow && (
                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="flex h-8 items-center gap-1 text-xs font-bold text-primary cursor-pointer hover:underline underline-offset-2 transition-all px-1"
                  >
                    {isExpanded ? (
                      <>
                        Sembunyikan <ChevronUp className="w-3 h-3" />
                      </>
                    ) : (
                      <>
                        Lihat semua <ChevronDown className="w-3 h-3" />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <FriendForm
        isOpen={friendFormId !== undefined}
        onClose={() => setFriendFormId(undefined)}
        editFriendId={friendFormId}
      />
      <GroupForm
        isOpen={groupFormId !== undefined}
        onClose={() => setGroupFormId(undefined)}
        editGroupId={groupFormId}
      />
      <ConfirmationModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={pendingDelete?.kind === "group" ? "Hapus circle ini?" : "Hapus teman ini?"}
        description={
          pendingDelete
            ? pendingDelete.kind === "group"
              ? `Circle ${pendingDelete.name} dihapus. Temannya tetap tersimpan.`
              : `${pendingDelete.name} dihapus dari teman tersimpan dan semua circle. Split bill yang lagi kamu isi gak berubah.`
            : ""
        }
        confirmText="Ya, hapus"
        tone="danger"
      />
    </div>
  );
};


