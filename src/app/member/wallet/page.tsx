"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { WalletStack } from "@/components/wallet/WalletStack";

function WalletPageInner() {
  // ?open=<id>: open that card (profile cards and the old detail URL link here)
  const openId = useSearchParams().get("open");
  return <WalletStack initialOpenId={openId} />;
}

export default function MemberWalletPage() {
  return (
    <div className="w-full max-w-[600px] mx-auto">
      <Suspense fallback={null}>
        <WalletPageInner />
      </Suspense>
    </div>
  );
}
