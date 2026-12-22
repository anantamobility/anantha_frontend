import { cn } from "@/features/shared/utils/cn";

export type StatusSegment = {
  key: string;
  label: string;
  count: number;
  colorClass: string;
};

type StatusBreakdownCardProps = {
  total: number;
  segments: StatusSegment[];
};

function pct(count: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((count / total) * 1000) / 10;
}

export function StatusBreakdownCard({
  total,
  segments,
}: StatusBreakdownCardProps) {
  return (
    <div className="space-y-4">
      <div className="flex h-3 overflow-hidden rounded-full bg-muted">
        {total > 0
          ? segments.map((segment) =>
              segment.count > 0 ? (
                <div
                  key={segment.key}
                  className={cn(
                    "h-full transition-[width] duration-500 ease-out",
                    segment.colorClass,
                  )}
                  style={{ width: `${(segment.count / total) * 100}%` }}
                  title={`${segment.label}: ${segment.count}`}
                />
              ) : null,
            )
          : (
              <div className="h-full w-full bg-muted" />
            )}
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {segments.map((segment) => (
          <li
            key={segment.key}
            className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-muted/40 px-3 py-2"
          >
            <span className="flex items-center gap-2 text-sm text-foreground">
              <span
                className={cn("h-2.5 w-2.5 shrink-0 rounded-full", segment.colorClass)}
                aria-hidden
              />
              {segment.label}
            </span>
            <span className="text-sm tabular-nums text-muted-foreground">
              <span className="font-semibold text-foreground">{segment.count}</span>
              <span className="ml-1 text-xs">({pct(segment.count, total)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
