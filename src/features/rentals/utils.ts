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

/** Backend: assign/deploy only IDLE vehicles whose current base location is this hub. */
export function idleVehiclesAtHub(vehicles: Vehicle[], hubId: string) {
  if (!hubId) return [];
  return vehicles.filter(
    (vehicle) =>
      vehicle.status === "IDLE" && vehicle.baseLocationId === hubId,
  );
}