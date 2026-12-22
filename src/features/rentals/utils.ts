import type { Rental, Vehicle } from "@/features/shared/entities";

export function money(value: string | number | null | undefined) {
  if (value == null || value === "") return "—";
  const raw = String(value);
  const num = Number(raw);
  if (!Number.isFinite(num)) return raw;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function activeVehicleLabel(rental: Rental) {
  const assignment = rental.assignments?.find((row) => row.status === "ACTIVE");
  return assignment?.vehicle?.registrationNumber ?? "—";
}

export function moneyNumber(value: string | number | null | undefined) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

/** Remaining rider deposit still required before a rental can be created directly. */
export function depositRemaining(
  amountRequired: string | number | null | undefined,
  balance: string | number | null | undefined,
) {
  return Math.max(0, moneyNumber(amountRequired) - moneyNumber(balance));
}

/** Backend: assign/deploy only IDLE vehicles whose current base location is this hub. */
export function idleVehiclesAtHub(vehicles: Vehicle[], hubId: string) {
  if (!hubId) return [];
  return vehicles.filter(
    (vehicle) =>
      vehicle.status === "IDLE" && vehicle.baseLocationId === hubId,
  );
}

const MS_DAY = 86_400_000;

/** Same billed-day count as backend daysInPeriod: a started UTC day is billable. */
export function billedDays(periodStart: string, periodEnd: string): number {
  const start = new Date(periodStart);
  const end = new Date(periodEnd);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.ceil((end.getTime() - start.getTime()) / MS_DAY);
}

/** Inclusive last billed UTC day. Does not mutate API periodStart/periodEnd. */
export function inclusiveEnd(periodStart: string, periodEnd: string): Date {
  const start = new Date(periodStart);
  const days = billedDays(periodStart, periodEnd);
  return new Date(start.getTime() + Math.max(days - 1, 0) * MS_DAY);
}

export function formatUtcDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toISOString().slice(0, 10);
}

/** Presentation-only range. Waiver payloads must keep the original API periodStart. */
export function formatDuePeriodLabel(
  periodStart: string,
  periodEnd: string,
): string {
  const days = billedDays(periodStart, periodEnd);
  if (days < 1) {
    return `${formatUtcDate(periodStart)} → ${formatUtcDate(periodEnd)}`;
  }
  return `${formatUtcDate(periodStart)} → ${formatUtcDate(
    inclusiveEnd(periodStart, periodEnd),
  )} (${days} days)`;
}