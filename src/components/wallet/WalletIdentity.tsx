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
  /** Digits only */
  number?: string;
  accountName?: string;
  className?: string;
}

/**
 * Logo on top, number and "a.n. owner" below: for the narrow wallet picker
 * cards, where a full number won't fit beside the logo. What friends see is
 * PaymentMethodRow.
 */
export const WalletIdentity = ({ providerName, type, number, accountName, className }: WalletIdentityProps) => {
  const info = getProviderLogoInfo(providerName, type);
  // Generic logo (bank typed by hand) or a mark without lettering: the logo
  // alone doesn't say which provider it is, so print the name too.
  const showProviderName = !!providerName.trim() && (!info.slug || !!info.square);

  return (
    <span className={cn("flex min-w-0 flex-col items-start gap-2", className)}>
      <span className="flex h-6 w-14 shrink-0 items-center justify-start overflow-hidden [&_svg]:!mx-0">
        <ProviderLogo entry={{ value: providerName, info }} className="w-full h-full" />
      </span>
      <span className="w-full min-w-0 text-left">
        <span className="block truncate text-sm font-bold tracking-wide text-foreground tabular-nums">
          {groupDigits(number ?? "")}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {showProviderName && <span className="font-semibold text-foreground/70">{providerName} · </span>}
          a.n. {accountName?.trim()}
        </span>
      </span>
    </span>
  );
};
