import React from "react";

interface SectionMessageProps {
  /** A spot illustration, sized `h-24 w-24`. */
  illustration: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

/** Empty or error state inside a section, under its SectionHeader. */
export function SectionMessage({ illustration, title, description, action }: SectionMessageProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-6 pb-8 pt-4 text-center">
      <div className="mb-1">{illustration}</div>
      <p className="text-sm font-bold text-foreground">{title}</p>
      <p className="max-w-[260px] text-xs text-muted-foreground">{description}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
