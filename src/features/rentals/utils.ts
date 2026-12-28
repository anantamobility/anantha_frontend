import type { DepositStatus, Rental, Vehicle } from "@/features/shared/entities";
import { formatMoney } from "@/features/shared/utils/money";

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

/** Amount still to collect on a rental's deposit. */
export function depositRemaining(
  amountRequired: string | number | null | undefined,
  balance: string | number | null | undefined,
) {
  return Math.max(0, moneyNumber(amountRequired) - moneyNumber(balance));
}

export function isDepositStatus(value: string): value is DepositStatus {
  switch (value) {
    case "PENDING":
    case "PARTIALLY_RECEIVED":
    case "RECEIVED":
    case "PARTIALLY_REFUNDED":
    case "REFUNDED":
      return true;
    default:
      return false;
  }
}

export function depositStatusHelp(
  status: string | undefined,
  view: {
    balance: string | number;
    refundable: string | number;
    nonRefundable: string | number;
    deposit: {
      amountRequired?: string | number;
      nonRefundableAmount?: string | number;
      refundableAmount?: string | number;
    };
  },
) {
  const required = formatMoney(view.deposit.amountRequired);
  const keptTarget = formatMoney(view.deposit.nonRefundableAmount);
  const refundableTarget = formatMoney(view.deposit.refundableAmount);
  const held = formatMoney(view.balance);
  const canRefund = formatMoney(view.refundable);
  const keptNow = formatMoney(view.nonRefundable);
  const stillToCollect = formatMoney(
    depositRemaining(view.deposit.amountRequired, view.balance),
  );
  const value = status ?? "";

  if (!isDepositStatus(value)) {
    return `This rental’s security deposit is ${required}. ${keptTarget} is kept by the company. ${refundableTarget} can be refunded later.`;
  }

  switch (value) {
    case "PENDING":
      return `Nothing has been collected yet. Collect ${required}: ${keptTarget} is kept by the company, and ${refundableTarget} can be refunded later.`;
    case "PARTIALLY_RECEIVED":
      return `Only ${held} of ${required} is held. Collect ${stillToCollect} more. The first ${keptTarget} collected is kept; only money above that becomes refundable.`;
    case "RECEIVED":
      return `The full ${required} is held. ${keptNow} is kept by the company. ${canRefund} can be refunded.`;
    case "PARTIALLY_REFUNDED":
      return `Some refundable money has already gone back. ${canRefund} can still be refunded. ${keptNow} stays kept by the company.`;
    case "REFUNDED":
      return `The refundable part is fully returned. ${keptNow} stays kept by the company. Nothing more can be refunded from this deposit.`;
    default: {
      const exhaustive: never = value;
      return exhaustive;
    }
  }
}

export function depositLedgerTypeLabel(type: string) {
  switch (type) {
    case "RECEIPT":
      return "Received";
    case "REFUND":
      return "Refunded to rider";
    case "DEDUCTION":
      return "Deducted from refundable";
    case "FORFEIT":
      return "Forfeited";
    case "REVERSAL":
      return "Reversed";
    default:
      return type;
  }
}

export function depositLedgerDirectionLabel(direction: string) {
  switch (direction) {
    case "CREDIT":
      return "Money in";
    case "DEBIT":
      return "Money out";
    default:
      return direction;
  }
}

/** Backend: assign/deploy only active IDLE vehicles whose current base location is this hub. */
export function idleVehiclesAtHub(vehicles: Vehicle[], hubId: string) {
  if (!hubId) return [];
  return vehicles.filter(
    (vehicle) =>
      vehicle.isActive &&
      vehicle.status === "IDLE" &&
      vehicle.baseLocationId === hubId,
  );
}

export function isClosedRental(status: string) {
  return status === "COMPLETED" || status === "TERMINATED" || status === "CANCELLED";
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