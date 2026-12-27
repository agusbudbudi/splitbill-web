"use client";

import React from "react";
import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { PaymentMethod } from "@/store/useWalletStore";
import { BANK_LOGOS, EWALLET_LOGOS, maskNumber } from "./PaymentMethodCard";
import { getProviderLogoInfo } from "@/lib/providerLogos";
import { DynamicFinLogo } from "./DynamicFinLogo";

interface WalletSelectionCardProps {
  method: PaymentMethod;
  isSelected: boolean;
  onClick: () => void;
}

export const WalletSelectionCard = ({
  method,
  isSelected,
  onClick,
}: WalletSelectionCardProps) => {
  const isBank = method.type === "bank";
  const logoInfo = getProviderLogoInfo(method.providerName, isBank ? "bank" : "ewallet");

  const rawNumber = isBank ? method.accountNumber : method.phoneNumber;
  const displayNumber = maskNumber(rawNumber);

  return (
    <Card
      onClick={onClick}
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "relative w-[44vw] sm:w-[220px] shrink-0 aspect-[1.45/1] rounded-sm border p-3.5 flex flex-col justify-between transition-all active:scale-95 text-left overflow-hidden select-none cursor-pointer shadow-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
        isSelected
          ? "border-primary bg-primary text-white"
          : "border-slate-200 bg-white text-slate-800 hover:border-slate-300",
      )}
    >
      {/* Top: Logo */}
      <div className="flex items-start justify-between">
        <div className="h-7 w-16 flex items-center">
          {logoInfo.slug ? (
            <DynamicFinLogo
              slug={logoInfo.slug}
              alt={method.providerName}
              className={cn(
                "filter drop-shadow-xs w-full h-full",
                isSelected && "brightness-0 invert"
              )}
            />
          ) : (
            <img
              src={logoInfo.image}
              alt={method.providerName}
              className={cn(
                "h-full w-auto object-contain filter drop-shadow-xs",
                isSelected && "brightness-0 invert"
              )}
            />
          )}
        </div>
      </div>

      {/* Bottom: Name & Number */}
      <div className="text-left space-y-0.5">
        <p
          className={cn(
            "text-xs font-semibold truncate leading-tight",
            isSelected ? "text-white" : "text-slate-700"
          )}
        >
          {method.accountName}
        </p>
        <p
          className={cn(
            "text-[11px] font-medium truncate leading-tight",
            isSelected ? "text-white/75" : "text-slate-500"
          )}
        >
          {method.providerName}
        </p>
        <div className="flex items-center gap-1.5 pt-0.5">
          <p
            className={cn(
              "font-mono text-sm tracking-widest font-black leading-tight",
              isSelected ? "text-white" : "text-slate-800"
            )}
          >
            {displayNumber}
          </p>
        </div>
      </div>

      {/* Selection Check */}
      {/* Selected: a white disc with a tick; unselected: an empty ring */}
      <span
        className={cn(
          "absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full transition-colors",
          isSelected ? "bg-white text-primary animate-in zoom-in duration-200" : "border-2 border-slate-200",
        )}
      >
        {isSelected && <Check className="h-3 w-3" strokeWidth={3.5} />}
      </span>
    </Card>
  );
};
