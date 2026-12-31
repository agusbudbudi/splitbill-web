import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionCard } from "@/components/ui/SectionCard";

interface SectionNavRowProps {
  href: string;
  /** A mini icon, sized `h-9 w-9`. */
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick?: () => void;
}

/** A section that is one tappable row: icon, title, explanation, chevron. */
export function SectionNavRow({ href, icon, title, description, onClick }: SectionNavRowProps) {
  return (
    <SectionCard className="overflow-hidden p-0">
      <Link
        href={href}
        onClick={onClick}
        className="flex items-center gap-3 p-4 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-foreground">{title}</span>
          <span className="block text-xs text-muted-foreground">{description}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </SectionCard>
  );
}
