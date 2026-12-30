"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { BucketDetail } from "@/components/split-later/BucketDetailPanel";
import { FLAT_BACKDROP } from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";

export default function BucketDetailClientPage({ bucketId }: { bucketId: string }) {
  const router = useRouter();

  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <Header
        title="Detail Split Later"
        showBackButton
        onBack={() => (canGoBackInApp() ? router.back() : router.push("/split-later"))}
      />
      <main className={cn("w-full max-w-[600px] flex-1 px-4 pb-8 pt-4 max-sm:pt-0", FLAT_BACKDROP)}>
        <BucketDetail bucketId={bucketId} basePath="/split-later" billBasePath="/history/split-bill" />
      </main>
    </div>
  );
}
