"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { validateEmail, validateName, validatePassword } from "@/lib/auth/utils";
import { cn } from "@/lib/utils";
import { AuthDivider, EmailToggle } from "./EmailToggle";
import { GoogleLoginButton } from "./GoogleLoginButton";
import { PasswordInput } from "./PasswordInput";

interface RegisterFormProps {
  onSubmit: (name: string, email: string, password: string) => Promise<void>;
  isLoading?: boolean;
}

/** Field names double as input ids. */
const FIELDS = ["name", "email", "password", "confirmPassword"] as const;
type FieldName = (typeof FIELDS)[number];

export function RegisterForm({ onSubmit, isLoading }: RegisterFormProps) {
  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [values, setValues] = useState<Record<FieldName, string>>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailOpen || isLoading) return;

    const next: typeof errors = {};
    if (!validateName(values.name)) next.name = "Minimal 2 huruf, tanpa angka atau simbol";
    if (!validateEmail(values.email.trim())) next.email = "Pakai email yang aktif. Contoh: nama@gmail.com";
    if (!validatePassword(values.password).isValid) next.password = "Minimal 8 karakter, pakai huruf atau angka";
    if (values.confirmPassword !== values.password) next.confirmPassword = "Passwordnya belum sama";
    setErrors(next);
    const firstInvalid = FIELDS.find((field) => next[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    await onSubmit(values.name.trim(), values.email.trim(), values.password);
  };

  const inputProps = (field: FieldName) => ({
    id: field,
    name: field,
    value: values[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    ...fieldErrorProps(field, errors[field]),
    className: cn(errors[field] && "border-destructive"),
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <GoogleLoginButton variant={isEmailOpen ? "outline" : "primary"} />
      <AuthDivider />

      {isEmailOpen ? (
        <>
          <Field id="name" label="Nama" error={errors.name}>
            <Input {...inputProps("name")} placeholder="Contoh: Andi Pratama" autoComplete="name" enterKeyHint="next" autoFocus />
          </Field>
          <Field id="email" label="Email" hint="Link verifikasinya dikirim ke sini" error={errors.email}>
            <Input
              {...inputProps("email")}
              type="email"
              placeholder="Contoh: nama@gmail.com"
              autoComplete="username"
              enterKeyHint="next"
            />
          </Field>
          <Field id="password" label="Password" hint="Minimal 8 karakter" error={errors.password}>
            <PasswordInput {...inputProps("password")} autoComplete="new-password" enterKeyHint="next" />
          </Field>
          <Field id="confirmPassword" label="Ulangi password" error={errors.confirmPassword}>
            <PasswordInput {...inputProps("confirmPassword")} autoComplete="new-password" enterKeyHint="go" />
          </Field>
          <Button type="submit" loading={isLoading} className="h-12 w-full font-bold">
            {isLoading ? "Memproses..." : "Buat akun"}
          </Button>
        </>
      ) : (
        <EmailToggle label="Daftar pakai email" onClick={() => setIsEmailOpen(true)} />
      )}

      <p className="text-balance text-center text-xs leading-relaxed text-muted-foreground">
        Dengan mendaftar, kamu setuju sama{" "}
        <Link href="/terms" className="font-semibold text-foreground underline underline-offset-2">
          Syarat dan ketentuan
        </Link>{" "}
        dan{" "}
        <Link href="/privacy" className="font-semibold text-foreground underline underline-offset-2">
          Kebijakan privasi
        </Link>
        .
      </p>
    </form>
  );
}
