"use client";

import { InvoiceLanding } from "@/app/invoice/components/InvoiceLanding";
import { FlatSectionsProvider, MEMBER_PANEL_BLEED } from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";

export default function MemberV2InvoicePage() {
  return (
    <div className={cn(MEMBER_PANEL_BLEED, "max-sm:pt-0")}>
      <h1 className="sr-only">Invoice</h1>
      <FlatSectionsProvider>
        <InvoiceLanding />
      </FlatSectionsProvider>
    </div>
  );
}
