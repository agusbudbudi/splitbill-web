"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useFriendStore } from "@/lib/stores/friendStore";
import { Contact, Save, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { trackSocial } from "@/lib/gtag";
import { getFriendAvatarUrl } from "@/lib/utils";
import { isContactPickerSupported, pickContact } from "@/lib/utils/contactPicker";

interface FriendFormProps {
  isOpen: boolean;
  onClose: () => void;
  editFriendId?: string | null;
}

/** Add or rename a saved friend. Name only: nothing reads a phone number any more. */
export const FriendForm = ({ isOpen, onClose, editFriendId }: FriendFormProps) => {
  const { addFriend, updateFriend, friends } = useFriendStore();

  const [name, setName] = useState("");
  const [contactPickerSupported, setContactPickerSupported] = useState(false);

  useEffect(() => {
    setContactPickerSupported(isContactPickerSupported());
  }, []);

  const handlePickContact = async () => {
    const contact = await pickContact();
    if (contact?.name) setName(contact.name);
  };

  // Prefill once per opening. Waits for the friend to exist (the persisted store
  // may still be loading), and never overwrites what the user has typed since.
  const prefilledFor = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!isOpen) {
      prefilledFor.current = undefined;
      return;
    }
    const key = editFriendId ?? null;
    if (prefilledFor.current === key) return;
    if (!key) {
      setName("");
      prefilledFor.current = key;
      return;
    }
    const friend = friends.find((f) => f.id === key);
    if (friend) {
      setName(friend.name);
      prefilledFor.current = key;
    }
  }, [editFriendId, isOpen, friends]);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Nama teman tidak boleh kosong");
      return;
    }
    const duplicate = friends.some(
      (f) => f.id !== editFriendId && f.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicate) {
      toast.error(`${trimmed} sudah ada di teman tersimpan`);
      return;
    }

    if (editFriendId) {
      updateFriend(editFriendId, { name: trimmed });
      trackSocial.manage("edit_friend");
      toast.success("Nama teman diperbarui");
    } else {
      addFriend({ name: trimmed });
      trackSocial.addFriend();
      toast.success("Teman ditambahkan");
    }

    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={editFriendId ? "Edit teman" : "Tambah teman"}
      showBackButton={false}
      footer={
        <Button onClick={handleSave} className="w-full h-12 text-base font-bold">
          {editFriendId ? (
            <>
              <Save className="w-5 h-5 mr-2" /> Simpan
            </>
          ) : (
            <>
              <UserPlus className="w-5 h-5 mr-2" /> Simpan teman
            </>
          )}
        </Button>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <div className="flex justify-center py-2">
          <img
            src={getFriendAvatarUrl(name.trim() || "placeholder", 128)}
            alt=""
            className="h-20 w-20 rounded-full border-4 border-primary/10 bg-white"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label htmlFor="friend-name" className="text-sm font-semibold text-foreground">
              Nama
            </label>
            {contactPickerSupported && (
              <button
                type="button"
                onClick={handlePickContact}
                className="flex items-center gap-1 text-xs font-semibold text-primary cursor-pointer"
              >
                <Contact className="w-3.5 h-3.5" />
                Pilih dari kontak
              </button>
            )}
          </div>
          <Input
            id="friend-name"
            placeholder="Contoh: Budi"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            className="bg-white h-12"
          />
          {editFriendId && (
            <p className="px-1 text-xs text-muted-foreground">
              Cuma mengubah teman tersimpan. Nama di split bill yang lagi kamu isi tetap.
            </p>
          )}
        </div>
      </form>
    </BottomSheet>
  );
};
