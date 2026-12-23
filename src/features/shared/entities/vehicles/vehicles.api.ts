import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { PaginatedListParams, PaginationMeta } from "@/features/shared/api/types";
import type { Vehicle } from "../types";

export type VehicleLookupParams = PaginatedListParams & {
  status?: string;
  assignedHubId?: string;
  baseLocationId?: string;
  unassigned?: boolean;
};

export async function fetchVehicles(params: VehicleLookupParams = {}) {
  const { unassigned, ...rest } = params;
  const response = await apiClient.get("/vehicles", {
    params: {
      limit: 100,
      ...rest,
      ...(unassigned ? { unassigned: "true" } : {}),
    },
  });
  return unwrapData<{ vehicles: Vehicle[]; pagination: PaginationMeta }>(response.data);
}

export async function fetchVehicle(id: string) {
  const response = await apiClient.get(`/vehicles/${id}`);
  return unwrapData<{ vehicle: Vehicle }>(response.data).vehicle;
}
