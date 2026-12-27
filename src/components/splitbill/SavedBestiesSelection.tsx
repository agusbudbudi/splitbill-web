"use client";

import React, { useState, useRef, useLayoutEffect } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Info, Check, Search, Plus } from "lucide-react";
import { useFriendStore } from "@/lib/stores/friendStore";
import { cn, getFriendAvatarUrl } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { useFlatSections } from "@/components/ui/SectionCard";
import { FriendsMiniIcon } from "@/components/illustrations/icons/MiniIcons";

interface SavedBestiesSelectionProps {
  selectedNames: string[];
  onToggleFriend: (friendName: string, friendId?: string) => void;
  onToggleGroup: (groupId: string) => void;
}

export const SavedBestiesSelection = ({
  selectedNames,
  onToggleFriend,
  onToggleGroup,
}: SavedBestiesSelectionProps) => {
  const { friends, groups, getFriendsInGroup } = useFriendStore();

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

  const hasSavedItems = friends.length > 0 || groupsWithMembers.length > 0;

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
            <p className="text-sm font-bold">Teman Tersimpan</p>
            <p className="text-xs text-muted-foreground">
              {friends.length} Teman & {groupsWithMembers.length} Circle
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
              <p className="text-[11px] text-muted-foreground">
                Tap circle atau nama teman buat langsung ikutkan ke split bill.
              </p>
            </div>

            {/* Circle Section */}
            {groupsWithMembers.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <label className="text-xs font-bold text-foreground/50 block">
                    Circle Gua 🤝
                  </label>
                </div>
                <div className="flex items-stretch gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {groupsWithMembers.map((group) => {
                    const members = getFriendsInGroup(group.id);
                    const allMembersAdded =
                      members.length > 0 &&
                      members.every((m) => selectedNames.includes(m.name));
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
            {friends.length > 0 && (
              <div className="space-y-3">
                <label className="text-xs font-bold text-foreground/50 block px-1">
                  Teman tersimpan
                </label>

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
                        Lihat Semua <ChevronDown className="w-3 h-3" />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};


