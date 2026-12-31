"use client";

import { Header } from "@/components/layout/Header";
import { ReviewForm } from "@/components/review/ReviewForm";

export default function ReviewClientPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <Header title="Ulasan dan masukan" showBackButton sticky />
      <ReviewForm />
    </div>
  );
}
