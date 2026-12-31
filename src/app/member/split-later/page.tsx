"use client";

import { Suspense } from "react";
import { SplitLaterPanel } from "@/components/split-later/SplitLaterPanel";
import { MemberPageSkeleton } from "@/components/ui/PageSkeletons";

export default function MemberSplitLaterPage() {
  return (
    <Suspense
      fallback={<MemberPageSkeleton />}
    >
      <SplitLaterPanel />
    </Suspense>
  );
}
