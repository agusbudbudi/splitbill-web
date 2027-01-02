"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { cn, getFriendAvatarUrl } from "@/lib/utils";

interface PersonSelectorProps {
  name: string;
  isSelected: boolean;
  onClick: (name: string) => void;
  size?: "sm" | "md" | "lg";
  /** Fade unselected avatars (toggle lists). Off for pick-one pickers */
  dimUnselected?: boolean;
}

export const PersonSelector = ({
  name,
  isSelected,
  onClick,
  size = "md",
  dimUnselected = true,
}: PersonSelectorProps) => {
  const containerSize =
    size === "sm" ? "w-8 h-8" : size === "lg" ? "w-16 h-16" : "w-10 h-10";
  const iconSize =
    size === "sm" ? "w-3 h-3" : size === "lg" ? "w-5 h-5" : "w-4 h-4";

  return (
    <button
      onClick={() => onClick(name)}
      className="group flex flex-col items-center gap-1.5 cursor-pointer"
    >
      <div
        className={cn(
          "relative rounded-full border transition-all p-0.5",
          containerSize,
          isSelected
            ? "border-primary bg-primary/5 shadow-sm"
            : dimUnselected
              ? "border-primary/5 opacity-40 grayscale-[50%]"
              : "border-border group-hover:border-primary/40 group-active:scale-95",
        )}
      >
        <img
          src={getFriendAvatarUrl(name, size === "lg" ? 128 : 48)}
          alt={name}
          className="w-full h-full rounded-full"
        />
        {isSelected && (
          <div className="absolute -top-1 -right-1 bg-white rounded-full">
            <CheckCircle2
              className={cn(
                "text-primary fill-primary text-white scale-90",
                iconSize,
              )}
            />
          </div>
        )}
      </div>
      <span
        className={cn(
          "transition-colors truncate",
          size === "lg" ? "text-xs max-w-[80px]" : "text-[10px] max-w-[60px]",
          isSelected
            ? "text-primary"
            : dimUnselected
              ? "text-muted-foreground/50"
              : "font-medium text-foreground",
        )}
      >
        {name}
      </span>
    </button>
  );
};
