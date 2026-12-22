import { useQueries } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import { fetchDashboard, fetchRentalStatus } from "../api/dashboard.api";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  snapshot: ["dashboard", "snapshot"] as const,
  rentals: ["dashboard", "rentals"] as const,
};

export function useDashboardQuery() {
  const { accessToken } = useAuth();
  const enabled = !!accessToken;

  const [snapshotQuery, rentalsQuery] = useQueries({
    queries: [
      {
        queryKey: dashboardKeys.snapshot,
        queryFn: fetchDashboard,
        enabled,
        staleTime: 30_000,
      },
      {
        queryKey: dashboardKeys.rentals,
        queryFn: fetchRentalStatus,
        enabled,
        staleTime: 30_000,
      },
    ],
  });

  const isLoading = snapshotQuery.isLoading || rentalsQuery.isLoading;
  const isError = snapshotQuery.isError || rentalsQuery.isError;
  const error = snapshotQuery.error ?? rentalsQuery.error ?? null;

  return {
    snapshot: snapshotQuery.data,
    rentals: rentalsQuery.data,
    isLoading,
    isError,
    error,
    snapshotQuery,
    rentalsQuery,
  };
}
