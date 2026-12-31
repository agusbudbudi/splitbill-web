import type { Metadata } from "next";
import { Suspense } from "react";
import NewSplitLaterClientPage from "./NewSplitLaterClientPage";
import { FlowPageSkeleton } from "@/components/ui/PageSkeletons";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const metadata: Metadata = {
  title: "Buat Split Later | SplitBill",
  description:
    "Kumpulkan foto struk saat liburan atau acara, lalu split belakangan dengan mudah. Fitur Split Later dari SplitBill.",
  // Login-only app screen; the public page is /split-later/cara-pakai
  robots: { index: false, follow: true },
};

const SKELETON = <FlowPageSkeleton title="Acaranya apa?" />;

export default function NewSplitLaterPage() {
  return (
    <ProtectedRoute fallback={SKELETON}>
      <Suspense fallback={SKELETON}>
        <NewSplitLaterClientPage />
      </Suspense>
    </ProtectedRoute>
  );
}
