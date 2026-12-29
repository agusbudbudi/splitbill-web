"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import { ProviderLogo } from "./ProviderPickerGrid";

/** Groups of 4 for readability ("0812 3456 7890"). Display only, saved without spaces. */
export const groupDigits = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, "$1 ");

interface WalletIdentityProps {
  providerName: string;
  type: "bank" | "ewallet";
  /** Digits only. Empty = placeholder (used by the add-form preview). */
  number?: string;
  accountName?: string;
  className?: string;
  /** Logo on top, text below: for narrow cards (wallet picker row) where a full number won't fit beside the logo. */
  compact?: boolean;
}

/**
 * Logo + number + "a.n. owner": how a wallet looks to friends. Shared by the
 * add-form preview and the wallet picker cards so both stay identical.
 */
export const WalletIdentity = ({ providerName, type, number, accountName, className, compact }: WalletIdentityProps) => {
  const info = getProviderLogoInfo(providerName, type);
  const name = accountName?.trim();
  const placeholder = type === "bank" ? "•••• •••• ••" : "08•• •••• ••••";
  // Generic logo (bank typed by hand) or a mark without lettering: the logo
  // alone doesn't say which provider it is, so print the name too.
  const showProviderName = !!providerName.trim() && (!info.slug || !!info.square);

  return (
    <span className={cn("flex min-w-0", compact ? "flex-col items-start gap-2" : "items-center gap-3", className)}>
      <span className={cn("flex shrink-0 items-center overflow-hidden", compact ? "h-6 w-14 justify-start [&_svg]:!mx-0" : "h-8 w-14 justify-center")}>
        <ProviderLogo entry={{ value: providerName, info }} className="w-full h-full" />
      </span>
      <span className={cn("min-w-0 text-left", compact ? "w-full" : "flex-1")}>
        <span
          className={cn(
            "block truncate font-bold tabular-nums",
            "text-sm tracking-wide",
            number ? "text-foreground" : "text-muted-foreground/50",
          )}
        >
          {number ? groupDigits(number) : placeholder}
        </span>
        <span className={cn("block truncate text-xs", name ? "text-muted-foreground" : "text-muted-foreground/50")}>
          {showProviderName && <span className="font-semibold text-foreground/70">{providerName} · </span>}
          a.n. {name || "Nama pemilik"}
        </span>
      </span>
    </span>
  );
};
