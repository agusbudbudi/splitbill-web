"use client";

import { useParams, useRouter } from "next/navigation";
import { InvoiceDetail } from "@/components/history/InvoiceDetail";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { FLAT_BACKDROP, FlatSectionsProvider } from "@/components/ui/SectionCard";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const listHref = isAuthenticated ? "/member/history?tab=invoice" : "/invoice";

  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background">
      <div className="relative flex min-h-screen w-full max-w-[600px] flex-col bg-background">
        {/* Not router.back(): right after finalizing, that is the wizard with an empty draft */}
        <Header title="Detail invoice" showBackButton onBack={() => router.push(listHref)} />

        <div className={cn("relative flex w-full flex-1 flex-col", FLAT_BACKDROP)}>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-64 bg-gradient-to-b from-primary via-primary/50 to-transparent" />
          <main className="relative z-10 px-3 pb-8 pt-3 max-sm:px-4">
            <FlatSectionsProvider>
              <InvoiceDetail id={id} listHref={listHref} floatingSummary />
            </FlatSectionsProvider>
          </main>
        </div>

        <Footer />
      </div>
    </div>
  );
}
