"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthNotice } from "@/components/auth/AuthNotice";
import {
  EmailInvalidSpot,
  EmailOfflineSpot,
  EmailPendingSpot,
  EmailVerifiedSpot,
} from "@/components/illustrations/spot/EmailStatusSpots";
import { Button } from "@/components/ui/Button";
import { Field, fieldErrorProps } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { resendVerification, verifyEmail } from "@/lib/api/auth";
import type { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/**
 * "invalid": the server turned the link down, so only a new one helps.
 * "failed": we never got an answer, so the same link may still work.
 */
type Status = "checking" | "verified" | "invalid" | "failed" | "resend" | "sent";

const SPOT_CLASS = "h-28 w-28";

const CONTENT: Record<Status, { art: React.ReactNode; title: string; description: string }> = {
  checking: {
    art: <EmailPendingSpot className={cn(SPOT_CLASS, "animate-pulse motion-reduce:animate-none")} />,
    title: "Memeriksa link kamu",
    description: "Tunggu sebentar, biasanya cuma beberapa detik.",
  },
  verified: {
    art: <EmailVerifiedSpot className={SPOT_CLASS} />,
    title: "Email kamu udah terverifikasi",
    description: "Akun kamu udah aktif. Masuk buat mulai split bill.",
  },
  invalid: {
    art: <EmailInvalidSpot className={SPOT_CLASS} />,
    title: "Link ini gak bisa dipakai",
    description: "Mungkin udah kedaluwarsa, udah pernah dipakai, atau kepotong. Isi email kamu buat minta link baru.",
  },
  failed: {
    art: <EmailOfflineSpot className={SPOT_CLASS} />,
    title: "Gagal memeriksa link",
    description: "Cek koneksi internet kamu, lalu coba lagi.",
  },
  resend: {
    art: <EmailPendingSpot className={SPOT_CLASS} />,
    title: "Minta link baru",
    description: "Isi email yang kamu pakai waktu daftar.",
  },
  sent: {
    art: <EmailPendingSpot className={SPOT_CLASS} />,
    title: "Cek email kamu",
    description: "Buka link di email dari SplitBill buat mengaktifkan akun.",
  },
};

/** The server answered and said no, as opposed to being down or unreachable. */
function isRejected(error: unknown) {
  const status = (error as Partial<ApiError>)?.status;
  return !!status && status >= 400 && status < 500 && status !== 408 && status !== 429;
}

async function checkLink(token: string): Promise<Status> {
  try {
    await verifyEmail(token);
    return "verified";
  } catch (err) {
    return isRejected(err) ? "invalid" : "failed";
  }
}

function getResendError(error: unknown) {
  if ((error as Partial<ApiError>)?.status === 429) return "Terlalu sering minta link. Tunggu beberapa menit, lalu coba lagi.";
  if (isRejected(error)) return (error as Error).message;
  return "Link baru gagal dikirim. Cek koneksi internet kamu, lalu coba lagi.";
}

interface ResendFormProps {
  email: string;
  onEmailChange: (email: string) => void;
  onSent: () => void;
}

function ResendForm({ email, onEmailChange, onSent }: ResendFormProps) {
  const [isSending, setIsSending] = useState(false);
  const [fieldError, setFieldError] = useState<string>();
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFieldError("Emailnya belum lengkap. Contoh: nama@gmail.com");
      document.getElementById("email")?.focus();
      return;
    }

    setIsSending(true);
    setSendError(null);
    try {
      await resendVerification(email.trim());
      onSent();
    } catch (err) {
      setSendError(getResendError(err));
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {sendError && <AuthNotice tone="error">{sendError}</AuthNotice>}
      <Field id="email" label="Email" error={fieldError}>
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => {
            onEmailChange(e.target.value);
            setFieldError(undefined);
          }}
          placeholder="Contoh: nama@gmail.com"
          autoComplete="email"
          enterKeyHint="send"
          {...fieldErrorProps("email", fieldError)}
          className={cn(fieldError && "border-destructive")}
        />
      </Field>
      <Button type="submit" loading={isSending} className="h-12 w-full font-bold">
        {isSending ? "Mengirim..." : "Kirim link baru"}
      </Button>
    </form>
  );
}

function VerifyContent({ token }: { token: string | null }) {
  const [status, setStatus] = useState<Status>(token ? "checking" : "invalid");
  const [email, setEmail] = useState("");
  const hasStarted = useRef(false);

  useEffect(() => {
    // A link works once. Strict mode runs effects twice in development, and the
    // second request would report a link that had just worked as invalid.
    if (!token || hasStarted.current) return;
    hasStarted.current = true;
    checkLink(token).then(setStatus);
  }, [token]);

  const { art, title, description } = CONTENT[status];
  const canSignIn = status === "invalid" || status === "resend" || status === "sent";

  return (
    <AuthLayout
      art={art}
      title={title}
      description={description}
      {...(canSignIn && { switchText: "Akun kamu udah aktif?", switchLabel: "Masuk", switchHref: "/login?method=email" })}
    >
      {status === "verified" && (
        <Button asChild className="h-12 w-full font-bold">
          <Link href="/login?method=email">Masuk ke akun</Link>
        </Button>
      )}

      {status === "failed" && (
        <div className="space-y-3">
          <Button
            type="button"
            onClick={() => {
              setStatus("checking");
              if (token) checkLink(token).then(setStatus);
            }}
            className="h-12 w-full font-bold"
          >
            Coba lagi
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setStatus("resend")}
            className="h-12 w-full border-slate-200 font-bold shadow-none"
          >
            Minta link baru
          </Button>
        </div>
      )}

      {(status === "invalid" || status === "resend") && (
        <ResendForm email={email} onEmailChange={setEmail} onSent={() => setStatus("sent")} />
      )}

      {status === "sent" && (
        <div className="space-y-4">
          <AuthNotice tone="success">
            <p className="break-words">
              Kalau {email.trim()} terdaftar dan belum aktif, link barunya bakal masuk ke sana. Cek juga folder spam.
            </p>
          </AuthNotice>
          <Button
            type="button"
            variant="outline"
            onClick={() => setStatus("resend")}
            className="h-12 w-full border-slate-200 font-bold shadow-none"
          >
            Ganti email atau kirim ulang
          </Button>
        </div>
      )}
    </AuthLayout>
  );
}

function VerifyPageContent() {
  const token = useSearchParams().get("token");
  // A different link starts over
  return <VerifyContent key={token} token={token} />;
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-white">
          <LoadingIndicator />
        </div>
      }
    >
      <VerifyPageContent />
    </Suspense>
  );
}
