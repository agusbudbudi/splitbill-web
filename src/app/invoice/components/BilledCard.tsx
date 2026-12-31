"use client";

import React from "react";
import { Check, Trash2 } from "lucide-react";
import type { BilledEntity } from "@/lib/types/invoice";
import { cn } from "@/lib/utils";
import { generateAvatarUrl } from "@/lib/utils/invoice";

interface BilledCardProps {
  entity: BilledEntity;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

/** One saved sender or recipient, inside a radiogroup. */
export function BilledCard({ entity, isSelected, onSelect, onRemove }: BilledCardProps) {
  return (
    <div
      className={cn(
        "flex items-center rounded-md border transition-colors",
        isSelected ? "border-primary bg-primary/5" : "border-slate-200/80 bg-white",
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={isSelected}
        onClick={onSelect}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md p-3 text-left focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span
          aria-hidden
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
            isSelected ? "border-primary bg-primary text-white" : "border-slate-300 bg-white",
          )}
        >
          {isSelected && <Check className="h-3 w-3" strokeWidth={3.5} />}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entity.avatar || generateAvatarUrl(entity.name)}
          alt=""
          className="h-10 w-10 shrink-0 rounded-full bg-slate-50 object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-foreground">{entity.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {[entity.phone, entity.email].filter(Boolean).join(" · ")}
          </span>
          {entity.address && <span className="block truncate text-xs text-muted-foreground">{entity.address}</span>}
        </span>
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus ${entity.name}`}
        className="mr-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
