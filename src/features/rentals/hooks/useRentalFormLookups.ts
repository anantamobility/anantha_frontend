import { useEffect } from "react";
import {
  useClientsQuery,
  useHubsQuery,
  useRateCardsQuery,
  useRidersQuery,
  useVehiclesQuery,
} from "@/features/shared/entities";

/**
 * Why: create-rental dropdowns only; detail deploy dialogs fetch hubs/vehicles themselves.
 */
export function useRentalFormLookups(formOpen: boolean) {
  const clientsQuery = useClientsQuery(undefined, formOpen);
  const hubsQuery = useHubsQuery(undefined, formOpen);
  const ridersQuery = useRidersQuery(undefined, formOpen);
  const vehiclesQuery = useVehiclesQuery({ status: "IDLE" }, formOpen);
  const rateCardsQuery = useRateCardsQuery();

  // Why: opening with a warm cache would skip fetch under staleTime; force refresh.
  useEffect(() => {
    if (!formOpen) return;
    void Promise.all([
      clientsQuery.refetch(),
      hubsQuery.refetch(),
      ridersQuery.refetch(),
      vehiclesQuery.refetch(),
      rateCardsQuery.refetch(),
    ]);
  }, [
    formOpen,
    clientsQuery.refetch,
    hubsQuery.refetch,
    ridersQuery.refetch,
    vehiclesQuery.refetch,
    rateCardsQuery.refetch,
  ]);

  return {
    clientsQuery,
    hubsQuery,
    ridersQuery,
    vehiclesQuery,
    rateCardsQuery,
  };
}
