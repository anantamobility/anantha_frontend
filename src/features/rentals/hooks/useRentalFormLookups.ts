import { useEffect } from "react";
import {
  useClientsQuery,
  useHubsQuery,
  useRidersQuery,
  useVehiclesQuery,
} from "@/features/shared/entities";

/**
 * Why: form dropdowns only need entity lists when the create dialog is open —
 * avoid four large GETs on every rentals visit (TanStack Query `enabled` / web.dev INP).
 */
export function useRentalFormLookups(formOpen: boolean) {
  const clientsQuery = useClientsQuery(undefined, formOpen);
  const hubsQuery = useHubsQuery(undefined, formOpen);
  const ridersQuery = useRidersQuery(undefined, formOpen);
  const vehiclesQuery = useVehiclesQuery(undefined, formOpen);

  // Why: opening the form with a warm cache would skip fetch under staleTime; force refresh.
  useEffect(() => {
    if (!formOpen) return;
    void Promise.all([
      clientsQuery.refetch(),
      hubsQuery.refetch(),
      ridersQuery.refetch(),
      vehiclesQuery.refetch(),
    ]);
  }, [
    formOpen,
    clientsQuery.refetch,
    hubsQuery.refetch,
    ridersQuery.refetch,
    vehiclesQuery.refetch,
  ]);

  return { clientsQuery, hubsQuery, ridersQuery, vehiclesQuery };
}
