import React from "react";
import { EmailMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { Button } from "@/components/ui/Button";

/** Divider under the Google button. */
export const AuthDivider = () => (
  <div aria-hidden className="flex items-center gap-3 text-xs text-muted-foreground">
    <span className="h-px flex-1 bg-slate-200" />
    atau
    <span className="h-px flex-1 bg-slate-200" />
  </div>
);

/** Opens the email form; Google stays the main way in. */
export const EmailToggle = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <Button
    type="button"
    variant="outline"
    onClick={onClick}
    className="h-12 w-full gap-2.5 border-slate-200 font-semibold shadow-none"
  >
    <EmailMiniIcon className="h-6 w-6" hue="blue" />
    {label}
  </Button>
);
