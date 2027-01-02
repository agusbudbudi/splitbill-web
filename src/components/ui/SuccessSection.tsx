"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedCheckmark } from "./AnimatedCheckmark";

interface SuccessAction {
  label: string;
  onClick: () => void;
  variant?: "outline" | "default" | "ghost";
  icon?: LucideIcon;
  className?: string;
}

interface SuccessSectionProps {
  title: string;
  subtitle: string;
  icon?: LucideIcon;
  illustration?: string;
  illustrationAlt?: string;
  /** Inline illustration (e.g. a spot SVG). Takes precedence over `illustration`. */
  illustrationNode?: React.ReactNode;
  actions: SuccessAction[];
  className?: string;
  stackActions?: boolean;
}

export function SuccessSection({
  title,
  subtitle,
  illustration,
  illustrationAlt,
  illustrationNode,
  actions,
  className,
  stackActions,
  children,
}: SuccessSectionProps & { children?: React.ReactNode }) {
  return (
    <div
      className={cn(
        "w-full flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-8 duration-700",
        className,
      )}
    >
      <div className="space-y-6 w-full flex flex-col items-center">
        <div className="flex w-full flex-col items-center gap-4">
          {illustrationNode ? (
            illustrationNode
          ) : illustration ? (
            <img
              src={illustration}
              alt={illustrationAlt || title}
              className="w-32 h-32 mx-auto object-contain"
            />
          ) : (
            <AnimatedCheckmark />
          )}

          <div className="space-y-1.5">
            <h3 className="font-bold text-xl text-foreground tracking-tight text-balance sm:text-2xl">
              {title}
            </h3>
            <p className="mx-auto max-w-[340px] text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">
              {subtitle}
            </p>
          </div>
        </div>

        {children}

        {actions.length > 0 && (
          <div
            className={cn(
              "flex flex-col w-full gap-3 mx-auto justify-center",
              !stackActions && "sm:flex-row",
            )}
          >
            {actions.map((action, index) => {
              const ActionIcon = action.icon;
              return (
                <Button
                  key={index}
                  variant={action.variant || "default"}
                  onClick={action.onClick}
                  className={cn(
                    "flex-1 rounded-sm font-bold transition-all active:scale-95 whitespace-nowrap",
                    action.variant === "default" && "shadow-lg shadow-primary/20",
                    action.className,
                  )}
                >
                  {ActionIcon && <ActionIcon className="w-5 h-5 mr-2" />}
                  {action.label}
                </Button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
