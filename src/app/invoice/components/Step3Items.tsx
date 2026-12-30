"use client";

import React, { useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { OrderInfoRow } from "@/components/profile/orders/OrderInfo";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { RichText } from "@/components/ui/RichText";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { SectionCard } from "@/components/ui/SectionCard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import type { InvoiceItem } from "@/lib/types/invoice";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";
import { formatToIDR } from "@/lib/utils/invoice";
import { TARGET, type InvoiceSheetProps } from "../blocker";

const FORM_ID = "invoice-item-form";

const DISCOUNT_TYPES = [
  { id: "amount", label: "Nominal" },
  { id: "percent", label: "Persen" },
] as const;

type ItemValues = Omit<InvoiceItem, "id" | "amount">;

function ItemForm({ item, onSave }: { item?: InvoiceItem; onSave: (values: ItemValues) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [qty, setQty] = useState(String(item?.qty ?? 1));
  const [rate, setRate] = useState(item?.rate ?? 0);
  const [description, setDescription] = useState(item?.description ?? "");
  const [errors, setErrors] = useState<{ name?: string; qty?: string; rate?: string }>({});

  const quantity = Number(qty) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Isi nama itemnya dulu";
    if (quantity < 1) next.qty = "Minimal 1";
    if (rate <= 0) next.rate = "Isi harganya dulu";
    setErrors(next);
    const firstError = Object.keys(next)[0];
    if (firstError) {
      document.getElementById(`item-${firstError}`)?.focus();
      return;
    }
    onSave({ name: name.trim(), qty: quantity, rate, description });
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="item-name" label="Nama item" error={errors.name}>
        <Input
          id="item-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="Contoh: Desain logo"
          autoComplete="off"
          enterKeyHint="next"
          autoFocus={!item}
          {...fieldErrorProps("item-name", errors.name)}
          className={cn(errors.name && "border-destructive")}
        />
      </Field>

      <div className="grid grid-cols-[5.5rem_1fr] gap-3">
        <Field id="item-qty" label="Jumlah" error={errors.qty}>
          <Input
            id="item-qty"
            inputMode="numeric"
            value={qty}
            onChange={(e) => {
              setQty(e.target.value.replace(/\D/g, "").slice(0, 6));
              setErrors((prev) => ({ ...prev, qty: undefined }));
            }}
            autoComplete="off"
            enterKeyHint="next"
            {...fieldErrorProps("item-qty", errors.qty)}
            className={cn("font-bold tabular-nums", errors.qty && "border-destructive")}
          />
        </Field>
        <Field id="item-rate" label="Harga satuan" error={errors.rate}>
          <CurrencyInput
            id="item-rate"
            inputMode="numeric"
            value={rate}
            onChange={(value) => {
              setRate(value);
              setErrors((prev) => ({ ...prev, rate: undefined }));
            }}
            placeholder="Contoh: Rp 500.000"
            autoComplete="off"
            enterKeyHint="done"
            {...fieldErrorProps("item-rate", errors.rate)}
            className={cn("font-bold tabular-nums", errors.rate && "border-destructive")}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between gap-4 px-1 text-sm">
        <span className="text-muted-foreground">Total item</span>
        <span className="min-w-0 break-words text-right font-bold text-foreground tabular-nums" aria-live="polite">
          {formatToIDR(quantity * rate)}
        </span>
      </div>

      <div className="space-y-2">
        <p id="item-description-label" className="px-1 text-sm font-bold text-foreground">
          Deskripsi <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
        </p>
        <RichTextEditor
          labelledBy="item-description-label"
          placeholder="Contoh: 3 konsep, 2 kali revisi"
          value={description}
          onChange={setDescription}
        />
      </div>
    </form>
  );
}

export function Step3Items({ sheet, onSheetChange }: InvoiceSheetProps) {
  const { currentInvoice, addItem, updateItem, removeItem, updateInvoice, calculateTotals } = useInvoiceStore();
  const [editingId, setEditingId] = useState<string | null>(null);

  const { items = [], subtotal = 0, discountAmount = 0, discountValue = 0, total = 0 } = currentInvoice;
  const discountType = currentInvoice.discountType ?? "amount";
  const editing = items.find((item) => item.id === editingId);

  const discountError =
    discountType === "percent"
      ? discountValue > 100
        ? "Diskon maksimal 100%"
        : undefined
      : discountValue > subtotal
        ? `Diskon gak bisa lebih dari subtotal (${formatToIDR(subtotal)})`
        : undefined;

  const openSheet = (id: string | null) => {
    setEditingId(id);
    onSheetChange("item");
  };

  const saveItem = (values: ItemValues) => {
    if (editing) updateItem(editing.id, values);
    else addItem(values);
    haptic();
    onSheetChange(null);
  };

  const setDiscount = (data: { discountType?: "amount" | "percent"; discountValue: number }) => {
    updateInvoice(data);
    calculateTotals();
  };

  return (
    <>
      <SectionCard id={TARGET.items} className="overflow-hidden">
        <div className="flex items-baseline justify-between gap-3 px-4 pb-1 pt-4">
          <h2 className="text-base font-bold text-foreground">Item yang ditagih</h2>
          {items.length > 0 && (
            <span className="shrink-0 text-xs font-semibold text-muted-foreground">{items.length} item</span>
          )}
        </div>

        {items.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openSheet(item.id)}
                  aria-label={`Edit ${item.name}, ${formatToIDR(item.amount)}`}
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-semibold text-foreground">{item.name}</span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {item.qty} x {formatToIDR(item.rate)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-foreground tabular-nums">
                    {formatToIDR(item.amount)}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                </button>
                <RichText html={item.description} className="px-4 pb-3 text-xs text-muted-foreground" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-1.5 px-6 py-4 text-center">
            <EmptyReceiptSpot className="mb-1 h-24 w-24" />
            <p className="text-sm font-bold text-foreground">Belum ada item</p>
            <p className="max-w-[260px] text-xs text-muted-foreground">
              Tambah jasa atau barang yang mau kamu tagih. Totalnya dihitung otomatis.
            </p>
          </div>
        )}

        <div className="px-4 pb-4 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => openSheet(null)}
            className="h-12 w-full border-slate-200 font-bold shadow-none"
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden />
            Tambah item
          </Button>
        </div>
      </SectionCard>

      {items.length > 0 && (
        <SectionCard className="space-y-3 p-4">
          <Field id={TARGET.discount} label="Diskon" optional error={discountError}>
            <SegmentedControl
              options={DISCOUNT_TYPES}
              activeId={discountType}
              // The number means something else after switching
              onChange={(id) => setDiscount({ discountType: id as "amount" | "percent", discountValue: 0 })}
              className="p-0"
            />
            {discountType === "percent" ? (
              <Input
                id={TARGET.discount}
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                value={discountValue || ""}
                onChange={(e) => setDiscount({ discountValue: Math.max(0, parseFloat(e.target.value) || 0) })}
                placeholder="Contoh: 10"
                autoComplete="off"
                enterKeyHint="done"
                {...fieldErrorProps(TARGET.discount, discountError)}
                className={cn("font-bold tabular-nums", discountError && "border-destructive")}
              />
            ) : (
              <CurrencyInput
                id={TARGET.discount}
                inputMode="numeric"
                value={discountValue}
                onChange={(value) => setDiscount({ discountValue: value })}
                placeholder="Contoh: Rp 50.000"
                autoComplete="off"
                enterKeyHint="done"
                {...fieldErrorProps(TARGET.discount, discountError)}
                className={cn("font-bold tabular-nums", discountError && "border-destructive")}
              />
            )}
          </Field>

          <dl className="space-y-2.5 border-t border-dashed border-slate-200 pt-3">
            {discountAmount > 0 && (
              <>
                <OrderInfoRow label="Subtotal">{formatToIDR(subtotal)}</OrderInfoRow>
                <OrderInfoRow label="Diskon">
                  <span className="text-emerald-600">-{formatToIDR(discountAmount)}</span>
                </OrderInfoRow>
              </>
            )}
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-sm font-bold text-foreground">Total</dt>
              <dd className="min-w-0 break-words text-right text-xl font-bold text-primary tabular-nums">
                {formatToIDR(total)}
              </dd>
            </div>
          </dl>
        </SectionCard>
      )}

      <BottomSheet
        isOpen={sheet === "item"}
        onClose={() => onSheetChange(null)}
        title={editing ? "Edit item" : "Tambah item"}
        footer={
          <div className={cn("grid gap-3", editing && "grid-cols-2")}>
            {editing && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  haptic("medium");
                  removeItem(editing.id);
                  onSheetChange(null);
                }}
                className="h-12 border-slate-200 font-bold text-destructive shadow-none hover:bg-destructive/5 hover:text-destructive"
              >
                Hapus item
              </Button>
            )}
            <Button type="submit" form={FORM_ID} className="h-12 font-bold">
              {editing ? "Simpan" : "Tambah item"}
            </Button>
          </div>
        }
      >
        <ItemForm item={editing} onSave={saveItem} />
      </BottomSheet>
    </>
  );
}
