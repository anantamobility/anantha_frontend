import type { BatteryType } from "@/features/shared/entities";

export const BATTERY_TYPES: BatteryType[] = ["SINGLE_BATTERY", "DOUBLE_BATTERY"];

export function isBatteryType(value: string): value is BatteryType {
  return value === "SINGLE_BATTERY" || value === "DOUBLE_BATTERY";
}

/** Mirrors backend hasRequiredBatteries for deploy-out. */
export function hasRequiredBatteries(
  batteryType: BatteryType,
  installedCount: number,
) {
  switch (batteryType) {
    case "SINGLE_BATTERY":
      return installedCount === 1;
    case "DOUBLE_BATTERY":
      return installedCount >= 1 && installedCount <= 2;
    default: {
      const exhaustive: never = batteryType;
      return exhaustive;
    }
  }
}

export function formatBatteryType(
  value: string | null | undefined,
): string {
  switch (value) {
    case "SINGLE_BATTERY":
      return "Single battery";
    case "DOUBLE_BATTERY":
      return "Double battery";
    case null:
    case undefined:
    case "":
      return "—";
    default:
      return value;
  }
}
