import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import { listBatteries, listBatteryMovements } from "../api/batteries.api";

export const batteryKeys = {
  all: ["batteries"] as const,
  list: () => [...batteryKeys.all, "list"] as const,
  movements: (id: string) => [...batteryKeys.all, "movements", id] as const,
};

export function useBatteriesListQuery() {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: batteryKeys.list(),
    queryFn: listBatteries,
    enabled: !!accessToken,
  });
}

export function useBatteryMovementsQuery(id: string, enabled = true) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: batteryKeys.movements(id),
    queryFn: () => listBatteryMovements(id),
    enabled: !!accessToken && enabled && !!id,
  });
}
