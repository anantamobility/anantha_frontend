import { cn } from "@/features/shared/utils/cn";

type LoadingSkeletonProps = {
  rows?: number;
  className?: string;
};

export function LoadingSkeleton({ rows = 6, className }: LoadingSkeletonProps) {
  return (
    // Why: min-height approximates a typical DataTable viewport to reduce CLS on list load.
    <div className={cn("min-h-[24rem] space-y-2", className)}>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-10 animate-pulse rounded-md bg-muted"
        />
      ))}
    </div>
  );
}
