"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { SectionCard } from "@/components/ui/SectionCard";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import type { BilledEntity } from "@/lib/types/invoice";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { TARGET, type InvoiceSheetProps } from "../blocker";
import { BilledCard } from "./BilledCard";

type Role = "by" | "to";

const COPY: Record<Role, { title: string; add: string; description: string; empty: string; namePlaceholder: string }> = {
  by: {
    title: "Pengirim",
    add: "Tambah pengirim",
    description: "Kamu atau usahamu, yang menagih.",
    empty: "Isi sekali aja, bisa dipakai lagi di invoice berikutnya.",
    namePlaceholder: "Contoh: AG Design",
  },
  to: {
    title: "Penerima",
    add: "Tambah penerima",
    description: "Klien atau pelanggan yang ditagih.",
    empty: "Belum ada penerima tersimpan.",
    namePlaceholder: "Contoh: Dapur Nusantara",
  },
};

const FORM_ID = "invoice-party-form";

type FormValues = Omit<BilledEntity, "id" | "avatar"> & { email: string; address: string };
type FormErrors = Partial<Record<keyof FormValues, string>>;

function validate(values: FormValues, role: Role): FormErrors {
  const errors: FormErrors = {};
  if (!values.name) errors.name = "Isi namanya dulu";
  if (!values.phone) errors.phone = "Isi nomor HP-nya dulu";
  if (values.email ? !/^\S+@\S+\.\S+$/.test(values.email) : role === "by") {
    errors.email = "Emailnya belum lengkap. Contoh: nama@gmail.com";
  }
  if (role === "by" && !values.address) errors.address = "Isi alamatnya dulu";
  return errors;
}

function PartyForm({ role, onSave }: { role: Role; onSave: (values: FormValues) => void }) {
  const [values, setValues] = useState<FormValues>({ name: "", phone: "", email: "", address: "" });
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed: FormValues = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
    };
    const next = validate(trimmed, role);
    setErrors(next);
    const firstError = Object.keys(next)[0];
    if (firstError) {
      document.getElementById(`party-${firstError}`)?.focus();
      return;
    }
    onSave(trimmed);
  };

  const inputProps = (key: keyof FormValues) => ({
    id: `party-${key}`,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
    autoComplete: "off",
    ...fieldErrorProps(`party-${key}`, errors[key]),
    className: cn(errors[key] && "border-destructive"),
  });

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="party-name" label="Nama" error={errors.name}>
        <Input {...inputProps("name")} placeholder={COPY[role].namePlaceholder} enterKeyHint="next" autoFocus />
      </Field>
      <Field id="party-phone" label="Nomor HP" error={errors.phone}>
        <Input {...inputProps("phone")} type="tel" placeholder="Contoh: 081234567890" enterKeyHint="next" />
      </Field>
      <Field id="party-email" label="Email" optional={role === "to"} error={errors.email}>
        <Input {...inputProps("email")} type="email" placeholder="Contoh: nama@gmail.com" enterKeyHint="next" />
      </Field>
      <Field id="party-address" label="Alamat" optional={role === "to"} error={errors.address}>
        <Input {...inputProps("address")} placeholder="Contoh: Jakarta Pusat" enterKeyHint="done" />
      </Field>
    </form>
  );
}

interface PartySectionProps {
  role: Role;
  list: BilledEntity[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

function PartySection({ role, list, selectedIndex, onSelect, onAdd, onRemove }: PartySectionProps) {
  const copy = COPY[role];
  const titleId = `${TARGET[role]}-title`;

  return (
    <SectionCard id={TARGET[role]} className="space-y-3 p-3">
      <div className="space-y-0.5 px-1 pt-1">
        <h2 id={titleId} className="text-base font-bold text-foreground">
          {copy.title}
        </h2>
        <p className="text-xs text-muted-foreground">{list.length > 0 ? copy.description : copy.empty}</p>
      </div>
      {list.length > 0 && (
        <div role="radiogroup" aria-labelledby={titleId} className="space-y-2">
          {list.map((entity, index) => (
            <BilledCard
              key={entity.id}
              entity={entity}
              isSelected={selectedIndex === index}
              onSelect={() => onSelect(index)}
              onRemove={() => onRemove(index)}
            />
          ))}
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={onAdd}
        className="h-12 w-full border-slate-200 font-bold shadow-none"
      >
        <Plus className="mr-2 h-4 w-4" aria-hidden />
        {copy.add}
      </Button>
    </SectionCard>
  );
}

export function Step2Billed({ sheet, onSheetChange }: InvoiceSheetProps) {
  const store = useInvoiceStore();
  const [removing, setRemoving] = useState<{ role: Role; index: number; name: string } | null>(null);

  // The store toggles, but tapping the current choice should keep it
  const select = (role: Role, index: number) => {
    const current = role === "by" ? store.selectedBilledByIndex : store.selectedBilledToIndex;
    if (current === index) return;
    haptic();
    if (role === "by") store.selectBilledBy(index);
    else store.selectBilledTo(index);
  };

  const save = (role: Role, values: FormValues) => {
    // The new one goes last, and is what this invoice is for
    if (role === "by") {
      store.addBilledBy(values);
      store.selectBilledBy(store.billedByList.length);
    } else {
      store.addBilledTo(values);
      store.selectBilledTo(store.billedToList.length);
    }
    haptic();
    onSheetChange(null);
  };

  const confirmRemove = () => {
    if (!removing) return;
    if (removing.role === "by") store.removeBilledBy(removing.index);
    else store.removeBilledTo(removing.index);
    setRemoving(null);
  };

  return (
    <>
      {(["by", "to"] as const).map((role) => {
        const list = role === "by" ? store.billedByList : store.billedToList;
        return (
          <PartySection
            key={role}
            role={role}
            list={list}
            selectedIndex={role === "by" ? store.selectedBilledByIndex : store.selectedBilledToIndex}
            onSelect={(index) => select(role, index)}
            onAdd={() => onSheetChange(role)}
            onRemove={(index) => setRemoving({ role, index, name: list[index].name })}
          />
        );
      })}

      {(["by", "to"] as const).map((role) => (
        <BottomSheet
          key={role}
          isOpen={sheet === role}
          onClose={() => onSheetChange(null)}
          title={COPY[role].add}
          footer={
            <Button type="submit" form={FORM_ID} className="h-12 w-full font-bold">
              Simpan
            </Button>
          }
        >
          <PartyForm role={role} onSave={(values) => save(role, values)} />
        </BottomSheet>
      ))}

      <ConfirmationModal
        isOpen={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
        title={`Hapus ${removing?.name ?? "kontak"}?`}
        description="Gak bisa dipilih lagi buat invoice berikutnya. Invoice yang udah jadi gak berubah."
        icon={Trash2}
        confirmText="Ya, hapus"
        tone="danger"
      />
    </>
  );
}
