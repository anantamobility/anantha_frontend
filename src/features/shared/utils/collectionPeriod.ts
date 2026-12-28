import type { CollectionPeriod } from "@/features/shared/entities";

export const COLLECTION_PERIODS: CollectionPeriod[] = [
  "WEEKLY",
  "FIFTEEN_DAYS",
  "MONTHLY",
];

export function isCollectionPeriod(value: string): value is CollectionPeriod {
  return COLLECTION_PERIODS.includes(value as CollectionPeriod);
}

export function formatCollectionPeriod(
  value: string | null | undefined,
): string {
  const period = value || "WEEKLY";
  if (!isCollectionPeriod(period)) return period;
  switch (period) {
    case "WEEKLY":
      return "Weekly";
    case "FIFTEEN_DAYS":
      return "15 days";
    case "MONTHLY":
      return "Monthly";
    default: {
      const exhaustive: never = period;
      return exhaustive;
    }
  }
}
