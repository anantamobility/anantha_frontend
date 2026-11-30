import type { Rental } from "@/features/shared/entities";

export function money(value: string | number | null | undefined) {
  if (value == null || value === "") return "—";
  return String(value);
}

export function activeVehicleLabel(rental: Rental) {
  const assignment = rental.assignments?.find((row) => row.status === "ACTIVE");
  return assignment?.vehicle?.registrationNumber ?? "—";
}