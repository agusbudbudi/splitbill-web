"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";

interface PanelBackButtonProps {
  /** Where to go when the page was opened directly (shared link, refresh). */
  fallbackHref: string;
  /** Only the arrow, for on top of a colored hero. */
  iconOnly?: boolean;
}

/** "Kembali" at the top of a member subpage, whose header only shows the logo. */
export function PanelBackButton({ fallbackHref, iconOnly = false }: PanelBackButtonProps) {
  const router = useRouter();

  return (
    <button
      type="button"
      aria-label={iconOnly ? "Kembali" : undefined}
      onClick={() => (canGoBackInApp() ? router.back() : router.push(fallbackHref))}
      className={cn(
        "group relative inline-flex cursor-pointer items-center gap-2 rounded-full text-sm font-bold text-muted-foreground transition-colors after:absolute after:-inset-y-1.5 after:content-[''] hover:text-primary focus-visible:outline-2 focus-visible:outline-primary",
        iconOnly ? "after:-inset-x-1.5" : "pr-3 after:inset-x-0",
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-muted-foreground transition-colors group-hover:text-primary">
        <ArrowLeft className="h-4 w-4" aria-hidden />
      </span>
      {!iconOnly && "Kembali"}
    </button>
  );
}
