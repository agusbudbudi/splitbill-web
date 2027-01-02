"use client";

import React from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { GoogleLoginButton } from "./GoogleLoginButton";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { CheckMiniIcon, EmailMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import Image from "next/image";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  redirectPath?: string;
  title?: string;
  description?: string;
  showRegisterLink?: boolean;
  iconSrc?: string;
  /** Inline illustration (e.g. a spot SVG). Takes precedence over iconSrc. */
  illustration?: React.ReactNode;
  /** Short reasons to sign in, shown as a checklist under the description */
  benefits?: string[];
}

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  redirectPath = "/member",
  title = "Simpan Split Bill Kamu",
  description = "Yuk masuk, supaya split bill tersimpan dan siap di-share kapan aja.",
  showRegisterLink = false,
  iconSrc,
  illustration,
  benefits,
}: AuthModalProps) {
  const searchParams = useSearchParams();
  const currentRedirect = searchParams.get("redirect") || redirectPath;

  // Relative path only — NextAuth's default redirect callback prepends
  // baseUrl itself for any url starting with "/", with no origin check
  // to fail. An absolute origin+path URL was rejected whenever NextAuth's
  // computed baseUrl didn't match window.location.origin exactly,
  // silently bouncing users back to "/" after Google login.
  const googleCallbackUrl = currentRedirect;

  const loginUrl = `/login?method=email&redirect=${encodeURIComponent(currentRedirect)}`;
  const registerUrl = `/register?redirect=${encodeURIComponent(currentRedirect)}`;

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={title}
    >
      <div className="flex flex-col items-center text-center px-1 pt-1 pb-2">
        {/* Illustration: shown whole (no circle crop) */}
        {illustration ? (
          illustration
        ) : iconSrc ? (
          <Image
            src={iconSrc}
            alt=""
            width={96}
            height={96}
            className="h-24 w-24 object-contain"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-8 w-8" />
          </div>
        )}

        <h3 className="mt-3 text-xl font-bold text-foreground text-balance">{title}</h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>

        {benefits && benefits.length > 0 && (
          <ul className="mt-4 w-full max-w-sm space-y-2 rounded-sm bg-slate-50 px-4 py-3 text-left">
            {benefits.map((text) => (
              <li key={text} className="flex items-start gap-2.5 text-sm text-foreground/80">
                <CheckMiniIcon className="mt-0.5 h-4 w-4" hue="green" />
                {text}
              </li>
            ))}
          </ul>
        )}

        {/* Auth buttons */}
        <div className="mt-5 w-full space-y-3">
          <GoogleLoginButton
            variant="primary"
            callbackUrl={googleCallbackUrl}
            onSuccess={() => {
              if (onSuccess) onSuccess();
              onClose();
            }}
          />

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-slate-200" />
            atau
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            href={loginUrl}
            onClick={onClose}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-sm border border-slate-200 bg-white font-semibold text-foreground transition-colors hover:bg-slate-50 active:bg-slate-100"
          >
            <EmailMiniIcon className="h-6 w-6" hue="blue" />
            <span>Masuk pakai email</span>
          </Link>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">Gratis, tanpa kartu kredit.</p>

        {showRegisterLink && (
          <p className="mt-2 text-xs text-muted-foreground">
            Belum punya akun?{" "}
            <Link href={registerUrl} onClick={onClose} className="font-bold text-primary hover:underline">
              Daftar sekarang
            </Link>
          </p>
        )}
      </div>
    </BottomSheet>
  );
}
