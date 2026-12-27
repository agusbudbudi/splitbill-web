"use client";

import { useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useAuthStore } from "@/lib/stores/authStore";
import { trackAuth } from "@/lib/gtag";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { GoogleIcon } from "./GoogleIcon";

interface GoogleLoginButtonProps {
  onSuccess?: () => void;
  callbackUrl?: string;
}

export function GoogleLoginButton({ onSuccess, callbackUrl }: GoogleLoginButtonProps) {
  const [localLoading, setLocalLoading] = useState(false);
  const { loginWithGoogle, isLoading: storeLoading } = useAuthStore();
  const isLoading = localLoading || storeLoading;

  const handleGoogleLogin = async () => {
    trackAuth.googleLoginClicked();
    setLocalLoading(true);

    try {
      // Trigger Google login flow via NextAuth.
      // NextAuth will redirect to Google, complete OAuth, and redirect back to this page.
      // Use the provided callbackUrl or fall back to current page (client-only)
      const resolvedCallback = callbackUrl || (typeof window !== "undefined" ? window.location.href : "/");
      await signIn("google", { callbackUrl: resolvedCallback });
    } catch (error: any) {
      console.error("Google Auth error:", error);
      const errMsg = error?.message || "Terjadi kesalahan saat masuk dengan Google";
      toast.error(errMsg);
      trackAuth.googleLoginFailed(errMsg);
      setLocalLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      disabled={isLoading}
      className="w-full h-12 border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 transition-colors rounded-sm flex items-center justify-center gap-3 font-semibold text-foreground cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      ) : (
        <GoogleIcon className="w-5 h-5" />
      )}
      <span>{isLoading ? "Menghubungkan..." : "Lanjutkan dengan Google"}</span>
    </button>
  );
}
