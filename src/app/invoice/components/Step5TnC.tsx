"use client";

import React from "react";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { SectionCard } from "@/components/ui/SectionCard";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";

export function Step5TnC() {
  const { currentInvoice, updateInvoice } = useInvoiceStore();

  return (
    <SectionCard className="space-y-4 p-4">
      <div className="space-y-2">
        <p id="invoice-tnc-label" className="px-1 text-sm font-bold text-foreground">
          Syarat dan ketentuan <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
        </p>
        <RichTextEditor
          labelledBy="invoice-tnc-label"
          placeholder="Contoh: Pembayaran paling lambat 7 hari setelah invoice diterima"
          value={currentInvoice.tnc || ""}
          onChange={(value) => updateInvoice({ tnc: value })}
        />
      </div>

      <Field id="invoice-footer" label="Kalimat penutup" optional hint="Muncul di bagian paling bawah invoice.">
        <Input
          id="invoice-footer"
          value={currentInvoice.footer || ""}
          onChange={(e) => updateInvoice({ footer: e.target.value })}
          placeholder="Contoh: Terima kasih atas kerja samanya"
          autoComplete="off"
          enterKeyHint="done"
        />
      </Field>
    </SectionCard>
  );
}
