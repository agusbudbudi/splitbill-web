"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { LoginForm } from "@/components/auth/LoginForm";
import { Button } from "@/components/ui/Button";
import { AuthFormSkeleton } from "@/components/ui/PageSkeletons";
import { resendVerification } from "@/lib/api/auth";
import type { ApiError } from "@/lib/api/client";
import { getSafeRedirect, withRedirect } from "@/lib/auth/redirect";
import { getErrorMessage } from "@/lib/auth/utils";
import { trackAuth } from "@/lib/gtag";
import { useAuthStore, type LoginCredentials } from "@/lib/stores/authStore";

const TITLE = "Masuk ke SplitBill";
const DESCRIPTION = "Lanjutin split bill bareng teman kamu.";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, isAuthenticated, initialize } = useAuthStore();

  const redirect = getSafeRedirect(searchParams.get("redirect"));
  const isJustRegistered = searchParams.get("registered") === "true";

  const [error, setError] = useState<string | null>(null);
  /** Set when the account still has to be verified. */
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [isResent, setIsResent] = useState(false);
  const [hasTried, setHasTried] = useState(false);

  // Also picks up the session when Google sends people back here
  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isAuthenticated) return;
    // Left by the register page, for when the redirect got lost on the way
    const saved = getSafeRedirect(sessionStorage.getItem("auth_redirect"));
    sessionStorage.removeItem("auth_redirect");
    router.push(redirect ?? saved ?? "/member");
  }, [isAuthenticated, redirect, router]);

  const handleLogin = async (credentials: LoginCredentials) => {
    setHasTried(true);
    setError(null);
    setUnverifiedEmail(null);
    setIsResent(false);
    try {
      await login(credentials);
      trackAuth.login();
    } catch (err) {
      const message = getErrorMessage(err);
      const isUnverified = (err as Partial<ApiError>).status === 403 || /verifikasi|verify/i.test(message);
      if (isUnverified) setUnverifiedEmail(credentials.email);
      else setError(message);
    }
  };

  const handleResend = async () => {
    if (!unverifiedEmail) return;
    setIsResending(true);
    setError(null);
    try {
      await resendVerification(unverifiedEmail);
      setUnverifiedEmail(null);
      setIsResent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout
      title={TITLE}
      description={DESCRIPTION}
      switchText="Belum punya akun?"
      switchLabel="Daftar"
      switchHref={withRedirect("/register", redirect)}
    >
      <div className="space-y-4">
        {!hasTried && isJustRegistered && (
          <AuthNotice tone="success">Akun kamu udah dibuat. Buka link verifikasi di email kamu, lalu masuk di sini.</AuthNotice>
        )}
        {!hasTried && !isJustRegistered && searchParams.get("expired") === "true" && (
          <AuthNotice tone="warning">Sesi kamu udah habis. Masuk lagi buat lanjut.</AuthNotice>
        )}
        {error && <AuthNotice tone="error">{error}</AuthNotice>}
        {isResent && <AuthNotice tone="success">Email verifikasi udah dikirim lagi. Cek inbox atau folder spam.</AuthNotice>}
        {unverifiedEmail && (
          <AuthNotice tone="warning">
            <p>Email kamu belum diverifikasi. Buka link di email dari SplitBill, cek juga folder spam.</p>
            <Button
              type="button"
              variant="outline"
              loading={isResending}
              onClick={handleResend}
              className="mt-3 h-11 w-full border-transparent bg-white font-bold text-amber-900 shadow-none"
            >
              {isResending ? "Mengirim..." : "Kirim ulang email"}
            </Button>
          </AuthNotice>
        )}

        <LoginForm
          onSubmit={handleLogin}
          // Signed in: keeps spinning until the next page is there
          isLoading={isLoading || isAuthenticated}
          emailFirst={isJustRegistered || searchParams.get("method") === "email"}
        />
      </div>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout title={TITLE} description={DESCRIPTION}>
          <AuthFormSkeleton />
        </AuthLayout>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
