import { useRentalDeploymentsQuery } from "@/features/deployments/hooks/useDeploymentsQuery";
import {
  useDepositLedgerQuery,
  useRentalCollectionsQuery,
  useRentalDepositQuery,
  useRentalDetailQuery,
  useRentalDuesQuery,
} from "./useRentalsQuery";

export function useRentalDetailQueries(detailId: string | null) {
  const detailQuery = useRentalDetailQuery(detailId);
  const duesQuery = useRentalDuesQuery(detailId);
  const collectionsQuery = useRentalCollectionsQuery(detailId);
  const depositQuery = useRentalDepositQuery(detailId);
  const depositId = depositQuery.data?.deposit?.id ?? null;
  const depositLedgerQuery = useDepositLedgerQuery(depositId);
  const deploymentsQuery = useRentalDeploymentsQuery(detailId);

  return {
    detailQuery,
    duesQuery,
    collectionsQuery,
    depositQuery,
    depositLedgerQuery,
    deploymentsQuery,
  };
}
