import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  /** Shows a "Lihat semua" pill leading here. */
  href?: string;
  /** Item count on the right, e.g. "3 goal". Ignored when `href` is set. */
  meta?: string;
}

/**
 * Title row of a section whose content runs edge to edge (a `divide-y` list, a
 * slider). Fixed height, so it stays put when the pill appears after loading.
 */
export function SectionHeader({ title, href, meta }: SectionHeaderProps) {
  return (
    <div className="flex h-[52px] items-center justify-between gap-3 px-4 pt-4 pb-1">
      <h2 className="min-w-0 truncate text-base font-bold text-foreground">{title}</h2>
      {!href && meta && (
        <span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">{meta}</span>
      )}
      {href && (
        <Link
          href={href}
          aria-label={`Lihat semua: ${title}`}
          className="relative flex h-8 shrink-0 items-center gap-0.5 rounded-full bg-primary/5 pl-3 pr-2 text-xs font-bold text-primary transition-colors after:absolute after:-inset-1.5 after:content-[''] hover:bg-primary/10"
        >
          Lihat semua
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
