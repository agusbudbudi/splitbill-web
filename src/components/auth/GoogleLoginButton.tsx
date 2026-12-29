"use client";

import { useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useAuthStore } from "@/lib/stores/authStore";
import { trackAuth } from "@/lib/gtag";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { GoogleIcon } from "./GoogleIcon";
import { cn } from "@/lib/utils";

interface GoogleLoginButtonProps {
  onSuccess?: () => void;
  callbackUrl?: string;
  /** "primary" = filled main CTA (auth modal); "outline" = neutral (login/register pages) */
  variant?: "outline" | "primary";
}

export function GoogleLoginButton({ onSuccess, callbackUrl, variant = "outline" }: GoogleLoginButtonProps) {
  const isPrimary = variant === "primary";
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
      className={cn(
        "w-full h-12 transition-colors rounded-sm flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        isPrimary
          ? "bg-primary text-primary-foreground font-bold hover:opacity-90 active:opacity-80"
          : "border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 font-semibold text-foreground",
      )}
    >
      {isLoading ? (
        <Loader2 className={cn("w-5 h-5 animate-spin", isPrimary ? "text-primary-foreground" : "text-muted-foreground")} />
      ) : isPrimary ? (
        // Google's mark needs a light ground, so it sits on a white disc
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
          <GoogleIcon className="h-4 w-4" />
        </span>
      ) : (
        <GoogleIcon className="w-5 h-5" />
      )}
      <span>{isLoading ? "Menghubungkan..." : "Lanjutkan dengan Google"}</span>
    </button>
  );
}
