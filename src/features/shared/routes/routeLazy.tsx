import { LoadingSkeleton } from "@/features/shared/components/common";

/** Why: Suspense fallback reserves list-like space to limit CLS while route chunks load (web.dev CLS). */
export function RouteFallback() {
  return (
    <div className="p-0">
      <LoadingSkeleton rows={8} className="min-h-[24rem]" />
    </div>
  );
}
