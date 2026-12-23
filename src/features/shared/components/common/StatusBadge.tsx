import { cn } from "@/features/shared/utils/cn";

const TONE_CLASS: Record<string, string> = {
  green: "bg-success/12 text-success ring-1 ring-inset ring-success/20",
  blue: "bg-info/12 text-info ring-1 ring-inset ring-info/20",
  amber: "bg-warning/12 text-warning ring-1 ring-inset ring-warning/25",
  red: "bg-destructive/12 text-destructive ring-1 ring-inset ring-destructive/20",
  slate: "bg-muted text-muted-foreground ring-1 ring-inset ring-border",
};

function toneForStatus(status: string): string {
  const value = status.toUpperCase();
  if (
    ["ACTIVE", "IDLE", "PAID", "CLEARED", "VERIFIED", "COMPLETED", "RECEIVED"].includes(
      value,
    )
  ) {
    return "green";
  }
  if (
    [
      "DEPLOYED",
      "PENDING",
      "DRAFT",
      "ONBOARDING",
      "PARTIALLY_PAID",
      "PARTIALLY_RECEIVED",
    ].includes(value)
  ) {
    return "blue";
  }
  if (
    [
      "ON_HOLD",
      "OVERDUE",
      "UNDER_REPAIR",
      "SUSPENDED",
      "PENDING_APPROVAL",
      "IN_SERVICE",
      "UNDER_REVIEW",
      "PARTIALLY_REFUNDED",
    ].includes(value)
  ) {
    return "amber";
  }
  if (
    [
      "FAILED",
      "CANCELLED",
      "TERMINATED",
      "OUT_OF_SERVICE",
      "DAMAGED",
      "REVERSED",
    ].includes(value)
  ) {
    return "red";
  }
  return "slate";
}

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const label = status.replaceAll("_", " ");
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize",
        TONE_CLASS[toneForStatus(status)],
        className,
      )}
      title={label}
    >
      {label}
    </span>
  );
}
