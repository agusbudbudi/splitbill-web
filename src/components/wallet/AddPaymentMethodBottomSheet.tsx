"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useWalletStore } from "@/store/useWalletStore";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { trackWallet } from "@/lib/gtag";
import { ProviderPickerGrid } from "./ProviderPickerGrid";
import { BANK_LOGOS, EWALLET_LOGOS } from "@/lib/providerLogos";

interface AddPaymentMethodBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onMethodAdded?: (id: string) => void;
}

/** Derived from central providerLogos — automatically includes any new provider added there. */
const PROVIDERS = [
  ...Object.keys(BANK_LOGOS).map((key) => ({ value: key, label: key, type: "bank" as const })),
  ...Object.keys(EWALLET_LOGOS).map((key) => ({ value: key, label: key, type: "ewallet" as const })),
];

export const AddPaymentMethodBottomSheet = ({
  isOpen,
  onClose,
  onMethodAdded,
}: AddPaymentMethodBottomSheetProps) => {
  const { addPaymentMethod } = useWalletStore();

  const [provider, setProvider] = useState("");
  const [name, setName] = useState("");
  const [details, setDetails] = useState(""); // Account Number or Phone Number
  const [bankName, setBankName] = useState(""); // Specific for Bank Transfer

  const handleSave = () => {
    if (!provider || !name || !details) {
      toast.error("Lengkapi nama dan nomornya dulu ya");
      return;
    }

    const selectedProvider = PROVIDERS.find((p) => p.value === provider);
    if (!selectedProvider) return;

    if (selectedProvider.value === "BankTransfer" && !bankName) {
      toast.error("Isi nama bank-nya dulu ya");
      return;
    }

    const finalProviderName =
      selectedProvider.value === "BankTransfer"
        ? bankName
        : selectedProvider.label;

    const id = addPaymentMethod({
      type: selectedProvider.type as "bank" | "ewallet",
      providerName: finalProviderName,
      accountName: name,
      accountNumber: selectedProvider.type === "bank" ? details : undefined,
      phoneNumber: selectedProvider.type === "ewallet" ? details : undefined,
    });

    if (onMethodAdded) {
      onMethodAdded(id);
    }

    toast.success("Dompet ditambahkan");
    trackWallet.addMethod(selectedProvider.type);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setProvider("");
    setName("");
    setDetails("");
    setBankName("");
  };

  const selectedProviderObj = PROVIDERS.find((p) => p.value === provider);
  const isBank = selectedProviderObj?.type === "bank";
  const isComplete =
    !!provider && !!name.trim() && !!details && (provider !== "BankTransfer" || !!bankName.trim());

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={() => {
        trackWallet.dropOff();
        onClose();
      }}
      title="Tambah dompet penerima"
      fullScreen
      footer={
        <Button onClick={handleSave} disabled={!isComplete} className="h-12 w-full text-base font-bold">
          <Check className="mr-2 h-5 w-5" /> Simpan dompet
        </Button>
      }
    >
      <div className="space-y-5 pb-safe">
        <ProviderPickerGrid
          selectedProvider={provider}
          onChange={(val) => {
            setProvider(val);
            setDetails("");
            setBankName("");
          }}
        />

        {!provider && (
          <p className="px-1 text-xs text-muted-foreground">Pilih bank atau e-wallet dulu, lalu isi datanya.</p>
        )}

        {provider && (
          <div className="space-y-4 border-t border-slate-100 pt-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
            {provider === "BankTransfer" && (
              <div className="space-y-2">
                <label htmlFor="wallet-bank" className="px-1 text-sm font-bold">Nama bank</label>
                <Input
                  id="wallet-bank"
                  placeholder="Contoh: BCA, Mandiri, BRI"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  autoComplete="off"
                  enterKeyHint="next"
                />
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="wallet-name" className="px-1 text-sm font-bold">
                {isBank ? "Nama pemilik rekening" : "Nama pemilik akun"}
              </label>
              <Input
                id="wallet-name"
                placeholder="Sesuai nama di akun"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                enterKeyHint="next"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="wallet-number" className="px-1 text-sm font-bold">
                {isBank ? "Nomor rekening" : "Nomor HP"}
              </label>
              <Input
                id="wallet-number"
                // Text + numeric keypad, not type="number": keeps the leading 0 of phone numbers
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="done"
                placeholder={isBank ? "Contoh: 1234567890" : "Contoh: 08123456789"}
                value={details}
                onChange={(e) => setDetails(e.target.value.replace(/[^0-9]/g, ""))}
                className="font-semibold tracking-wide tabular-nums"
              />
              <p className="px-1 text-xs text-muted-foreground">
                Cek lagi nomornya, teman bakal transfer ke sini.
              </p>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
