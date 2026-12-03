import type { ReactNode } from "react";
import { cn } from "@/features/shared/utils/cn";

export function FormSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-3 rounded-lg border border-border bg-card/50 p-3.5">
      <legend className="px-1 text-section text-foreground">{title}</legend>
      {children}
    </fieldset>
  );
}

export function Field({
  label,
  children,
  required,
  hint,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-label text-foreground">
        {label}
        {required ? (
          <span className="ml-0.5 text-destructive" aria-hidden>
            *
          </span>
        ) : null}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1 text-helper">{hint}</p> : null}
    </label>
  );
}

export const inputClass = cn(
  "h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground",
  "placeholder:text-muted-foreground/70",
  "transition-ui focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/25",
  "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70",
);

export const textareaClass = cn(
  "min-h-20 w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground",
  "placeholder:text-muted-foreground/70",
  "transition-ui focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/25",
  "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70",
);
