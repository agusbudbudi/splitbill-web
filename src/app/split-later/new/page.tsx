import type { Metadata } from "next";
import { Suspense } from "react";
import NewSplitLaterClientPage from "./NewSplitLaterClientPage";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const metadata: Metadata = {
  title: "Buat Split Later | SplitBill",
  description:
    "Kumpulkan foto struk saat liburan atau acara, lalu split belakangan dengan mudah. Fitur Split Later dari SplitBill.",
  // Login-only app screen; the public page is /split-later/cara-pakai
  robots: { index: false, follow: true },
};

export default function NewSplitLaterPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={
        <div className="min-h-screen bg-background flex flex-col items-center justify-center">
          <LoadingIndicator />
        </div>
      }>
        <NewSplitLaterClientPage />
      </Suspense>
    </ProtectedRoute>
  );
}
