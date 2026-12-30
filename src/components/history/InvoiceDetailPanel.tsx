"use client";

import { useParams } from "next/navigation";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import { FlatSectionsProvider, MEMBER_PANEL_BLEED } from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";
import { InvoiceDetail } from "./InvoiceDetail";

const LIST_HREF = "/member/history?tab=invoice";

export function InvoiceDetailPanel() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className={cn("mx-auto w-full max-w-[600px] space-y-3", MEMBER_PANEL_BLEED)}>
      <PanelBackButton fallbackHref={LIST_HREF} />
      <FlatSectionsProvider>
        <InvoiceDetail id={id} listHref={LIST_HREF} />
      </FlatSectionsProvider>
    </div>
  );
}
