"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useWalletStore } from "@/store/useWalletStore";
import { useAuthStore } from "@/lib/stores/authStore";
import { Check, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { cn } from "@/lib/utils";
import { trackWallet } from "@/lib/gtag";
import { OtherBankList, ProviderLogo, ProviderPickerGrid } from "./ProviderPickerGrid";
import { BANK_LOGOS, getProviderLogoInfo, resolveBankKey } from "@/lib/providerLogos";
import { PaymentMethodRow } from "./PaymentMethodsSection";
import { groupDigits } from "./WalletIdentity";

interface AddPaymentMethodBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onMethodAdded?: (id: string) => void;
}

type Step = "pick" | "other" | "form";

const BANK_MIN = 8;
const BANK_MAX = 18;

/** Digits only; e-wallet numbers typed as +62/62 become 08... */
const normalizePhone = (digits: string) => (digits.startsWith("62") ? `0${digits.slice(2)}` : digits);

function validateNumber(digits: string, isBank: boolean): string | null {
  if (!digits) return isBank ? "Isi nomor rekeningnya dulu" : "Isi nomor HP-nya dulu";
  if (isBank) {
    if (digits.length < BANK_MIN) return `Nomor rekening biasanya minimal ${BANK_MIN} digit`;
    if (digits.length > BANK_MAX) return `Nomor rekening kepanjangan, maksimal ${BANK_MAX} digit`;
    return null;
  }
  const phone = normalizePhone(digits);
  if (!phone.startsWith("08")) return "Nomor HP diawali 08 atau 62";
  if (phone.length < 10 || phone.length > 13) return "Nomor HP biasanya 10–13 digit";
  return null;
}

const validateName = (name: string) => (name.trim().length < 2 ? "Isi nama pemiliknya dulu" : null);

export const AddPaymentMethodBottomSheet = ({
  isOpen,
  onClose,
  onMethodAdded,
}: AddPaymentMethodBottomSheetProps) => {
  const { addPaymentMethod, paymentMethods } = useWalletStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState<Step>("pick");
  const [provider, setProvider] = useState("");
  const [name, setName] = useState("");
  const [details, setDetails] = useState(""); // Account Number or Phone Number, digits only
  const [bankName, setBankName] = useState(""); // Only for a bank typed by hand (BankTransfer)
  const [prefilledName, setPrefilledName] = useState<string | null>(null);
  const [touched, setTouched] = useState({ name: false, number: false, bank: false });

  const nameRef = useRef<HTMLInputElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const bankRef = useRef<HTMLInputElement>(null);

  // Owner name is almost always the user themself: prefill from the last saved
  // wallet, else the account name. Only when the field is still empty.
  useEffect(() => {
    if (!isOpen || name) return;
    const guess = paymentMethods[0]?.accountName || user?.name || "";
    if (guess) {
      setName(guess);
      setPrefilledName(guess);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const isCustomBank = provider === "BankTransfer";
  const isBank = isCustomBank || provider in BANK_LOGOS;
  // A known bank typed by hand is saved under its canonical key ("bca" -> "BCA")
  const finalProviderName = isCustomBank ? resolveBankKey(bankName) ?? bankName.trim() : provider;
  const providerLabel = isCustomBank ? bankName.trim() || "Bank lain" : provider;

  // Land the cursor on the first empty field after the step transition
  useEffect(() => {
    if (step !== "form") return;
    const t = setTimeout(() => {
      if (isCustomBank && !bankName.trim()) bankRef.current?.focus();
      else if (!name.trim()) nameRef.current?.focus();
      else numberRef.current?.focus();
    }, 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, provider]);

  const nameError = validateName(name);
  const numberError = validateNumber(details, isBank);
  const bankError = isCustomBank && !bankName.trim() ? "Isi nama bank-nya dulu" : null;
  const isValid = !!provider && !nameError && !numberError && !bankError;

  const resetForm = () => {
    setStep("pick");
    setProvider("");
    setName("");
    setDetails("");
    setBankName("");
    setPrefilledName(null);
    setTouched({ name: false, number: false, bank: false });
  };

  const choose = (value: string, source: "grid" | "other_list" | "custom", customName = "") => {
    if (value !== provider) {
      setDetails("");
      setTouched((t) => ({ ...t, number: false }));
    }
    setProvider(value);
    setBankName(customName);
    setStep("form");
    const type = value === "BankTransfer" || value in BANK_LOGOS ? "bank" : "ewallet";
    trackWallet.selectProvider(value === "BankTransfer" ? customName : value, type, source);
  };

  const closeSheet = () => {
    // Furthest point reached, not the current step (they may have tapped back to the grid)
    const typedSomething = !!details || (isCustomBank && !!bankName.trim()) || (!!name.trim() && name !== prefilledName);
    const stage = !provider ? "pick_provider" : typedSomething ? "form_partial" : "form_empty";
    trackWallet.dropOff(stage);
    // Keep what was typed (the sheet stays mounted), but reopen on the right step
    if (step === "other") setStep(provider ? "form" : "pick");
    onClose();
  };

  /** Header back arrow walks back through the steps before closing. */
  const handleBack = () => {
    if (step === "form") setStep("pick");
    else if (step === "other") setStep("pick");
    else closeSheet();
  };

  const handleSave = () => {
    if (!isValid) {
      setTouched({ name: true, number: true, bank: true });
      if (bankError) bankRef.current?.focus();
      else if (nameError) nameRef.current?.focus();
      else numberRef.current?.focus();
      return;
    }

    const type = isBank ? "bank" : "ewallet";
    const id = addPaymentMethod({
      type,
      providerName: finalProviderName,
      accountName: name.trim(),
      accountNumber: isBank ? details : undefined,
      phoneNumber: isBank ? undefined : normalizePhone(details),
    });

    onMethodAdded?.(id);
    toast.success("Dompet ditambahkan");
    trackWallet.addMethod(type, finalProviderName, prefilledName !== null && name.trim() === prefilledName.trim());
    resetForm();
    onClose();
  };

  const title = step === "other" ? "Pilih bank" : step === "form" ? `Isi data ${providerLabel}` : "Tambah dompet penerima";
  const logoInfo = getProviderLogoInfo(isCustomBank ? bankName : provider, isBank ? "bank" : "ewallet");

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={closeSheet}
      onBack={handleBack}
      title={title}
      fullScreen
      footer={
        step === "form" ? (
          <Button onClick={handleSave} className="h-12 w-full text-base font-bold">
            <Check className="mr-2 h-5 w-5" /> Simpan dompet
          </Button>
        ) : undefined
      }
    >
      <div className="pb-safe">
        {step === "pick" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <p className="px-1 text-sm text-muted-foreground">
              Pilih tempat teman transfer uangnya ke kamu.
            </p>
            <ProviderPickerGrid
              onSelect={(value) => choose(value, "grid")}
              onOpenOtherBanks={() => setStep("other")}
            />
          </div>
        )}

        {step === "other" && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-200">
            <OtherBankList
              onSelect={(value) => choose(value, "other_list")}
              onCustom={(typed) => choose("BankTransfer", "custom", typed)}
            />
          </div>
        )}

        {step === "form" && provider && (
          <form
            className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200"
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
            noValidate
          >
            {/* Selected provider, with a way back */}
            <div className="flex items-center gap-3 rounded-sm border border-slate-100 bg-slate-50/60 px-3 py-2.5">
              <span className="flex h-9 w-16 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-white p-1.5">
                <ProviderLogo entry={{ value: providerLabel, info: logoInfo }} className="w-full h-full" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block truncate text-sm font-bold text-foreground">{providerLabel}</span>
                <span className="block text-xs text-muted-foreground">{isBank ? "Transfer bank" : "E-wallet"}</span>
              </span>
              <button
                type="button"
                onClick={() => setStep("pick")}
                className="shrink-0 rounded-sm px-2 py-1 text-sm font-bold text-primary hover:bg-primary/5 cursor-pointer"
              >
                Ganti
              </button>
            </div>

            {isCustomBank && (
              <Field id="wallet-bank" label="Nama bank" error={touched.bank ? bankError : null}>
                <Input
                  ref={bankRef}
                  id="wallet-bank"
                  placeholder="Contoh: Bank Sinarmas"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, bank: true }))}
                  autoComplete="off"
                  enterKeyHint="next"
                  aria-invalid={touched.bank && !!bankError}
                  className={cn(touched.bank && bankError && "border-destructive/50")}
                />
              </Field>
            )}

            <Field
              id="wallet-name"
              label={isBank ? "Nama pemilik rekening" : "Nama pemilik akun"}
              error={touched.name ? nameError : null}
              hint={prefilledName && name === prefilledName ? "Diisi otomatis, ubah kalau beda" : undefined}
            >
              <Input
                ref={nameRef}
                id="wallet-name"
                placeholder="Sesuai nama di akun"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                autoComplete="name"
                autoCapitalize="words"
                enterKeyHint="next"
                aria-invalid={touched.name && !!nameError}
                className={cn(touched.name && nameError && "border-destructive/50")}
              />
            </Field>

            <Field
              id="wallet-number"
              label={isBank ? "Nomor rekening" : "Nomor HP"}
              error={touched.number ? numberError : null}
              hint="Cek lagi nomornya, teman bakal transfer ke sini."
            >
              <Input
                ref={numberRef}
                id="wallet-number"
                // Text + numeric keypad, not type="number": keeps the leading 0 of phone numbers
                type="text"
                inputMode="numeric"
                autoComplete={isBank ? "off" : "tel-national"}
                enterKeyHint="done"
                placeholder={isBank ? "Contoh: 1234 5678 90" : "Contoh: 0812 3456 7890"}
                value={groupDigits(details)}
                onChange={(e) => {
                  const el = e.target;
                  const digits = el.value.replace(/[^0-9]/g, "").slice(0, 20);
                  const next = isBank ? digits : normalizePhone(digits);
                  // Keep the caret after the same digit, despite the regrouping
                  // (and the 62 -> 0 swap, which drops one digit)
                  let digitsBefore = el.value.slice(0, el.selectionStart ?? el.value.length).replace(/[^0-9]/g, "").length;
                  digitsBefore = Math.max(0, Math.min(next.length, digitsBefore - (digits.length - next.length)));
                  setDetails(next);
                  requestAnimationFrame(() => {
                    const pos = groupDigits(next.slice(0, digitsBefore)).length;
                    el.setSelectionRange(pos, pos);
                  });
                }}
                onBlur={() => setTouched((t) => ({ ...t, number: true }))}
                aria-invalid={touched.number && !!numberError}
                className={cn(
                  "font-medium tracking-wide tabular-nums",
                  touched.number && numberError && "border-destructive/50",
                )}
              />
            </Field>

            {/* Preview: the same row friends see on the bill */}
            <div className="space-y-2">
              <p className="px-1 text-xs font-semibold text-muted-foreground">
                Begini teman kamu lihat
              </p>
              <ul>
                <PaymentMethodRow
                  preview
                  method={{
                    type: isBank ? "bank" : "ewallet",
                    providerName: finalProviderName,
                    accountName: name.trim(),
                    accountNumber: isBank ? details : undefined,
                    phoneNumber: isBank ? undefined : normalizePhone(details),
                  }}
                />
              </ul>
              <p className="flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Cuma nomor tujuan transfer, bukan PIN atau password.
              </p>
            </div>

            {/* Lets Enter on the keypad submit */}
            <button type="submit" hidden aria-hidden tabIndex={-1} />
          </form>
        )}
      </div>
    </BottomSheet>
  );
};

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string | null;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="px-1 text-sm font-bold">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="px-1 text-xs font-medium text-destructive animate-in fade-in slide-in-from-top-1">
          {error}
        </p>
      ) : hint ? (
        <p className="px-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
