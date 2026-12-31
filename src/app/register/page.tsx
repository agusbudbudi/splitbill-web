"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthFormSkeleton } from "@/components/ui/PageSkeletons";
import { getSafeRedirect, withRedirect } from "@/lib/auth/redirect";
import { getErrorMessage } from "@/lib/auth/utils";
import { trackAuth } from "@/lib/gtag";
import { useAuthStore } from "@/lib/stores/authStore";

const TITLE = "Buat akun SplitBill";
const DESCRIPTION = "Gratis. Split bill kamu tersimpan dan gampang dibagikan.";

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, isLoading, isAuthenticated, initialize } = useAuthStore();
  const redirect = getSafeRedirect(searchParams.get("redirect"));
  const [error, setError] = useState<string | null>(null);

  // Also picks up the session when Google sends people back here
  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isAuthenticated) router.push(redirect ?? "/member");
  }, [isAuthenticated, redirect, router]);

  const handleRegister = async (name: string, email: string, password: string) => {
    setError(null);
    try {
      await register(name, email, password);
      trackAuth.signUp();
      if (redirect) sessionStorage.setItem("auth_redirect", redirect);
      router.push(withRedirect("/login?registered=true", redirect));
    } catch (err) {
      setError(getErrorMessage(err));
      // The form is taller than a phone screen, and the message sits above it
      window.scrollTo(0, 0);
    }
  };

  return (
    <AuthLayout
      title={TITLE}
      description={DESCRIPTION}
      switchText="Udah punya akun?"
      switchLabel="Masuk"
      switchHref={withRedirect("/login", redirect)}
    >
      <div className="space-y-4">
        {error && <AuthNotice tone="error">{error}</AuthNotice>}
        <RegisterForm onSubmit={handleRegister} isLoading={isLoading} />
      </div>
    </AuthLayout>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout title={TITLE} description={DESCRIPTION}>
          <AuthFormSkeleton />
        </AuthLayout>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
