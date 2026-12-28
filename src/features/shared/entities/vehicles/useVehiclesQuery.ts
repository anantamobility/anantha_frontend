import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import {
  fetchVehicle,
  fetchVehicles,
  type VehicleLookupParams,
} from "./vehicles.api";

export const vehicleEntityKeys = {
  all: ["entities", "vehicles"] as const,
  list: (params: VehicleLookupParams = {}) =>
    [...vehicleEntityKeys.all, "list", params] as const,
  detail: (id: string) => [...vehicleEntityKeys.all, "detail", id] as const,
};

export function useVehiclesQuery(
  searchOrParams?: string | VehicleLookupParams,
  enabled = true,
) {
  const { accessToken } = useAuth();
  const params: VehicleLookupParams =
    typeof searchOrParams === "string"
      ? { search: searchOrParams }
      : (searchOrParams ?? {});
  return useQuery({
    queryKey: vehicleEntityKeys.list(params),
    queryFn: () =>
      fetchVehicles({
        page: 1,
        limit: 100,
        ...params,
        search: params.search || undefined,
      }),
    enabled: !!accessToken && enabled,
    staleTime: 60_000,
  });
}

export function useVehicleDetailQuery(id: string, enabled = true) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: vehicleEntityKeys.detail(id),
    queryFn: () => fetchVehicle(id),
    enabled: !!accessToken && enabled && !!id,
    // Why: battery slot occupancy changes with each install or remove.
    staleTime: 0,
  });
}
