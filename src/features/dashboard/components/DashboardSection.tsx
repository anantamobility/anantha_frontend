import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/features/shared/utils/cn";

type DashboardSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function DashboardSection({
  title,
  description,
  children,
  className,
  style,
}: DashboardSectionProps) {
  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-card p-5 shadow-sm",
        "animate-[dash-fade-up_480ms_ease-out_both]",
        className,
      )}
      style={style}
    >
      <header className="mb-4">
        <h2 className="text-section text-foreground">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-helper">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
