"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import type { LoginCredentials } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";
import { AuthDivider, EmailToggle } from "./EmailToggle";
import { GoogleLoginButton } from "./GoogleLoginButton";
import { PasswordInput } from "./PasswordInput";

interface LoginFormProps {
  onSubmit: (credentials: LoginCredentials) => Promise<void>;
  isLoading?: boolean;
  /** Start with the email form open. */
  emailFirst?: boolean;
}

export function LoginForm({ onSubmit, isLoading, emailFirst = false }: LoginFormProps) {
  const [isEmailOpen, setIsEmailOpen] = useState(emailFirst);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailOpen || isLoading) return;

    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Emailnya belum lengkap. Contoh: nama@gmail.com";
    if (!password) next.password = "Isi password kamu dulu";
    setErrors(next);
    if (next.email || next.password) {
      document.getElementById(next.email ? "email" : "password")?.focus();
      return;
    }

    await onSubmit({ email: email.trim(), password });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <GoogleLoginButton variant={isEmailOpen ? "outline" : "primary"} />
      <AuthDivider />

      {isEmailOpen ? (
        <>
          <Field id="email" label="Email" error={errors.email}>
            <Input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="Contoh: nama@gmail.com"
              autoComplete="username"
              enterKeyHint="next"
              autoFocus={!emailFirst}
              {...fieldErrorProps("email", errors.email)}
              className={cn(errors.email && "border-destructive")}
            />
          </Field>
          <Field id="password" label="Password" error={errors.password}>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              autoComplete="current-password"
              enterKeyHint="go"
              {...fieldErrorProps("password", errors.password)}
              className={cn(errors.password && "border-destructive")}
            />
          </Field>
          <Button type="submit" loading={isLoading} className="h-12 w-full font-bold">
            {isLoading ? "Memproses..." : "Masuk"}
          </Button>
        </>
      ) : (
        <EmailToggle label="Masuk pakai email" onClick={() => setIsEmailOpen(true)} />
      )}
    </form>
  );
}
