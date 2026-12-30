"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

/** Password field with a show/hide button. */
export function PasswordInput({ className, ...props }: Omit<InputProps, "type">) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input type={isVisible ? "text" : "password"} className={cn("pr-12", className)} {...props} />
      <button
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? "Sembunyikan password" : "Lihat password"}
        className="absolute right-0 top-0 flex h-12 w-12 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <Icon className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}
