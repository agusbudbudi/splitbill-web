"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EntryPointCardData } from "@/lib/types/entryPoint";

interface EntryPointCardProps {
  data: EntryPointCardData;
  className?: string;
}

export const EntryPointCard = ({ data, className }: EntryPointCardProps) => {
  const {
    imageUrl,
    imageAlt,
    title,
    subtitle,
    ctaText,
    url,
    footerText,
    footerIconUrl,
    ribbonText,
  } = data;

  const isExternal = !!url && url.startsWith("http");

  const cardBody = (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-md border border-slate-200/80 bg-white",
        url && "transition-[background-color,transform] hover:bg-slate-50 active:scale-[0.99] motion-reduce:transition-none",
        className,
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-slate-50">
        <Image
          src={imageUrl || "/img/pwa-banner.png"}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 50vw, 200px"
          className="object-cover"
        />
        {ribbonText && (
          <span className="absolute bottom-2 left-2 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold leading-tight text-violet-700">
            {ribbonText}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="line-clamp-2 text-sm font-bold leading-snug text-foreground">
          {title}
        </p>

        {subtitle && (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {subtitle}
          </p>
        )}

        {ctaText && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-primary">
            {ctaText}
            <ArrowRight className="h-3 w-3" />
          </span>
        )}

        {footerText && (
          <div className="mt-auto flex items-center gap-1 border-t border-slate-100 pt-2 text-[11px] text-muted-foreground">
            {footerIconUrl && (
              <span className="relative w-4 h-4 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={footerIconUrl}
                  alt=""
                  fill
                  sizes="16px"
                  className="object-cover"
                />
              </span>
            )}
            <span className="truncate">{footerText}</span>
          </div>
        )}
      </div>
    </div>
  );

  if (!url) return cardBody;

  if (isExternal) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="block rounded-md focus-visible:outline-2 focus-visible:outline-primary">
        {cardBody}
      </a>
    );
  }

  return (
    <Link href={url} className="block rounded-md focus-visible:outline-2 focus-visible:outline-primary">
      {cardBody}
    </Link>
  );
};
