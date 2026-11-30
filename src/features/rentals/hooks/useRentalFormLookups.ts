import { useEffect } from "react";
import {
  useClientsQuery,
  useHubsQuery,
  useRidersQuery,
  useVehiclesQuery,
} from "@/features/shared/entities";

/**
 * Why: create form + detail deploy dialogs need entity lists; skip four large GETs
 * on every rentals visit until one of those surfaces is open.
 */
export function useRentalFormLookups(lookupsNeeded: boolean) {
  const clientsQuery = useClientsQuery(undefined, lookupsNeeded);
  const hubsQuery = useHubsQuery(undefined, lookupsNeeded);
  const ridersQuery = useRidersQuery(undefined, lookupsNeeded);
  const vehiclesQuery = useVehiclesQuery(undefined, lookupsNeeded);

  // Why: opening with a warm cache would skip fetch under staleTime; force refresh.
  useEffect(() => {
    if (!lookupsNeeded) return;
    void Promise.all([
      clientsQuery.refetch(),
      hubsQuery.refetch(),
      ridersQuery.refetch(),
      vehiclesQuery.refetch(),
    ]);
  }, [
    lookupsNeeded,
    clientsQuery.refetch,
    hubsQuery.refetch,
    ridersQuery.refetch,
    vehiclesQuery.refetch,
  ]);

  return { clientsQuery, hubsQuery, ridersQuery, vehiclesQuery };
}
