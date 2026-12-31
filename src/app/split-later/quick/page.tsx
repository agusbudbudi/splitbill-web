import type { Metadata } from "next";
import { Suspense } from "react";
import QuickCaptureClientPage from "./QuickCaptureClientPage";
import { FlowPageSkeleton } from "@/components/ui/PageSkeletons";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const metadata: Metadata = {
  title: "Foto Struk | Split Later | SplitBill",
  description: "Foto struk sekarang, simpan ke Split Later, lanjutin itungannya kapan aja.",
  robots: { index: false, follow: true },
};

const SKELETON = <FlowPageSkeleton title="Foto struk" plain />;

export default function QuickCapturePage() {
  return (
    <ProtectedRoute fallback={SKELETON}>
      <Suspense
        fallback={SKELETON}
      >
        <QuickCaptureClientPage />
      </Suspense>
    </ProtectedRoute>
  );
}
