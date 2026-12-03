import { useEffect } from "react";
import {
  useClientsQuery,
  useHubsQuery,
  useRidersQuery,
} from "@/features/shared/entities";

/**
 * Why: create-rental dropdowns only; detail deploy dialogs fetch hubs/vehicles themselves.
 */
export function useRentalFormLookups(formOpen: boolean) {
  const clientsQuery = useClientsQuery(undefined, formOpen);
  const hubsQuery = useHubsQuery(undefined, formOpen);
  const ridersQuery = useRidersQuery(undefined, formOpen);

  // Why: opening with a warm cache would skip fetch under staleTime; force refresh.
  useEffect(() => {
    if (!formOpen) return;
    void Promise.all([
      clientsQuery.refetch(),
      hubsQuery.refetch(),
      ridersQuery.refetch(),
    ]);
  }, [
    formOpen,
    clientsQuery.refetch,
    hubsQuery.refetch,
    ridersQuery.refetch,
  ]);

  return { clientsQuery, hubsQuery, ridersQuery };
}
