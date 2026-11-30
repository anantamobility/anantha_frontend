import type { VehicleStatusPayload } from "./api/vehicles.api";

export const VEHICLE_STATUSES: VehicleStatusPayload["status"][] = [
  "IDLE",
  "DEPLOYED",
  "IN_SERVICE",
  "UNDER_REPAIR",
  "OUT_OF_SERVICE",
  "RETIRED",
];

export const INITIAL_VEHICLE_STATUS_FORM = {
  status: "IDLE" as VehicleStatusPayload["status"],
  reason: "",
};

export type VehicleStatusFormState = typeof INITIAL_VEHICLE_STATUS_FORM;