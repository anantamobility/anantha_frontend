import { useEffect } from "react";
import {
  useClientsQuery,
  useHubsQuery,
  useRateCardsQuery,
  useRidersQuery,
} from "@/features/shared/entities";

/**
 * Why: create-rental dropdowns only; vehicle assignment happens later from rental detail.
 */
export function useRentalFormLookups(formOpen: boolean) {
  const clientsQuery = useClientsQuery(undefined, formOpen);
  const hubsQuery = useHubsQuery(undefined, formOpen);
  const ridersQuery = useRidersQuery(undefined, formOpen);
  const rateCardsQuery = useRateCardsQuery();

  // Why: opening with a warm cache would skip fetch under staleTime; force refresh.
  useEffect(() => {
    if (!formOpen) return;
    void Promise.all([
      clientsQuery.refetch(),
      hubsQuery.refetch(),
      ridersQuery.refetch(),
      rateCardsQuery.refetch(),
    ]);
  }, [
    formOpen,
    clientsQuery.refetch,
    hubsQuery.refetch,
    ridersQuery.refetch,
    rateCardsQuery.refetch,
  ]);

  return {
    clientsQuery,
    hubsQuery,
    ridersQuery,
    rateCardsQuery,
  };
}
