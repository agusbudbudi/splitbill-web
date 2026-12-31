import React from "react";

interface FieldProps {
  /** id of the input inside. */
  id: string;
  label: string;
  optional?: boolean;
  /** Shown under the input until there is an error. */
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

/** Label, input, and its error. Give the input `fieldErrorProps(id, error)`. */
export function Field({ id, label, optional, hint, error, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block px-1 text-sm font-bold text-foreground">
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground"> (opsional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="px-1 text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="px-1 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export const fieldErrorProps = (id: string, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});
