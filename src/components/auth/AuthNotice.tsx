import React from "react";
import { cn } from "@/lib/utils";

const TONES = {
  error: "bg-destructive/10 text-destructive",
  success: "bg-emerald-50 text-emerald-800",
  warning: "bg-amber-100/70 text-amber-900",
};

/** What just happened, above the login or register form. */
export function AuthNotice({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-md px-4 py-3 text-sm font-medium", TONES[tone])}>
      {children}
    </div>
  );
}
