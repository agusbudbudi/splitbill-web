"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { DatePicker, addDaysValue, toDateValue } from "@/components/ui/DatePicker";
import { SectionCard } from "@/components/ui/SectionCard";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import { cn } from "@/lib/utils";
import { INVOICE_NO_SUFFIX_LENGTH } from "@/lib/utils/invoice";
import { logoToDataUrl } from "@/lib/utils/logoImage";
import { TARGET } from "../blocker";

export function Step1Details() {
  const { currentInvoice, updateInvoice } = useInvoiceStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isReadingLogo, setIsReadingLogo] = useState(false);

  const { invoiceNo = "", invoiceDate = "", dueDate = "", logo } = currentInvoice;
  const prefix = invoiceNo.slice(0, -INVOICE_NO_SUFFIX_LENGTH);
  const suffix = invoiceNo.slice(-INVOICE_NO_SUFFIX_LENGTH);

  const invoiceDateError = invoiceDate ? undefined : "Isi tanggal invoice-nya dulu";
  // YYYY-MM-DD, so comparing the text compares the dates
  const dueDateError = !dueDate
    ? "Isi jatuh temponya dulu"
    : invoiceDate && dueDate < invoiceDate
      ? "Jatuh tempo gak bisa sebelum tanggal invoice"
      : undefined;

  const handleLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // So picking the same file again still fires
    e.target.value = "";
    if (!file) return;
    setIsReadingLogo(true);
    try {
      updateInvoice({ logo: await logoToDataUrl(file) });
    } catch (error) {
      console.error("Failed to read logo:", error);
      toast.error("Gambarnya gak bisa dibuka. Coba pakai PNG atau JPG.");
    } finally {
      setIsReadingLogo(false);
    }
  };

  return (
    <>
      <SectionCard className="space-y-4 p-4">
        <Field id="invoice-prefix" label="Awalan nomor" hint={`Nomor invoice: ${invoiceNo}`}>
          <Input
            id="invoice-prefix"
            value={prefix}
            onChange={(e) => updateInvoice({ invoiceNo: e.target.value + suffix })}
            placeholder="Contoh: INV-"
            autoComplete="off"
            autoCapitalize="characters"
            enterKeyHint="next"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <Field id={TARGET.invoiceDate} label="Tanggal invoice" error={invoiceDateError}>
            <DatePicker
              id={TARGET.invoiceDate}
              value={invoiceDate}
              onChange={(v) => updateInvoice({ invoiceDate: v })}
              title="Tanggal invoice"
              presets={[
                { label: "Hari ini", value: toDateValue(new Date()) },
                { label: "Kemarin", value: addDaysValue(-1) },
              ]}
              {...fieldErrorProps(TARGET.invoiceDate, invoiceDateError)}
              className={cn(invoiceDateError && "border-destructive")}
            />
          </Field>
          <Field id={TARGET.dueDate} label="Jatuh tempo" error={dueDateError}>
            <DatePicker
              id={TARGET.dueDate}
              value={dueDate}
              min={invoiceDate || undefined}
              onChange={(v) => updateInvoice({ dueDate: v })}
              title="Jatuh tempo"
              // Counted from the invoice date, the usual payment terms
              presets={[7, 14, 30].map((days) => ({
                label: `${days} hari`,
                value: addDaysValue(days, invoiceDate || undefined),
              }))}
              {...fieldErrorProps(TARGET.dueDate, dueDateError)}
              className={cn(dueDateError && "border-destructive")}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard className="space-y-3 p-4">
        <div className="space-y-0.5 px-1">
          <h2 className="text-base font-bold text-foreground">
            Logo usaha <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
          </h2>
          <p className="text-xs text-muted-foreground">Muncul di pojok kanan atas PDF.</p>
        </div>

        {logo && (
          <div className="flex h-28 items-center justify-center rounded-md bg-slate-50 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="Logo usaha kamu" className="max-h-full max-w-full object-contain" />
          </div>
        )}
        <div className={cn("grid gap-3", logo && "grid-cols-2")}>
          {logo && (
            <Button
              type="button"
              variant="outline"
              onClick={() => updateInvoice({ logo: undefined })}
              className="h-12 border-slate-200 font-bold text-destructive shadow-none hover:bg-destructive/5 hover:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" aria-hidden />
              Hapus
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            loading={isReadingLogo}
            onClick={() => fileInputRef.current?.click()}
            className="h-12 border-slate-200 font-bold shadow-none"
          >
            {!isReadingLogo && <ImagePlus className="mr-2 h-4 w-4" aria-hidden />}
            {logo ? "Ganti" : "Pilih gambar"}
          </Button>
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogo} className="hidden" tabIndex={-1} />
      </SectionCard>
    </>
  );
}
