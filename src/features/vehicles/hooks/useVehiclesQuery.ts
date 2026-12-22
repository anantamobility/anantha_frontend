import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import { listVehicles, type VehicleListParams } from "../api/vehicles.api";

export const vehicleKeys = {
  all: ["vehicles"] as const,
  list: (params: VehicleListParams) =>
    [...vehicleKeys.all, "list", params] as const,
};

export function useVehiclesListQuery(
  page: number,
  limit: number,
  search: string,
  filters: {
    status?: string;
    assignedHubId?: string;
    unassigned?: boolean;
  } = {},
) {
  const { accessToken } = useAuth();
  const params: VehicleListParams = {
    page,
    limit,
    search: search || undefined,
    status: filters.status || undefined,
    assignedHubId: filters.unassigned ? undefined : filters.assignedHubId || undefined,
    unassigned: filters.unassigned || undefined,
  };
  return useQuery({
    queryKey: vehicleKeys.list(params),
    queryFn: () => listVehicles(params),
    enabled: !!accessToken,
    placeholderData: (prev) => prev,
  });
}
