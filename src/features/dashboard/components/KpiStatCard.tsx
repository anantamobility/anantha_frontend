import type { CSSProperties } from "react";
import { cn } from "@/features/shared/utils/cn";

type KpiStatCardProps = {
  label: string;
  value: number | string;
  hint?: string;
  accent?: "primary" | "accent" | "lime";
  className?: string;
  style?: CSSProperties;
};

const ACCENT_BAR: Record<NonNullable<KpiStatCardProps["accent"]>, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  lime: "bg-lime",
};

export function KpiStatCard({
  label,
  value,
  hint,
  accent = "primary",
  className,
  style,
}: KpiStatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-card p-5 shadow-sm",
        "animate-[dash-fade-up_420ms_ease-out_both]",
        className,
      )}
      style={style}
    >
      <div
        className={cn("absolute inset-y-0 left-0 w-1", ACCENT_BAR[accent])}
        aria-hidden
      />
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-1 text-helper">{hint}</p> : null}
    </div>
  );
}
