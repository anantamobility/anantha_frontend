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

  return { clientsQuery, hubsQuery, ridersQuery, vehiclesQuery };
}
