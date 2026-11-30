import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import { fetchHubs } from "./hubs.api";

export const hubEntityKeys = {
  all: ["entities", "hubs"] as const,
  list: (search?: string) => [...hubEntityKeys.all, "list", search ?? ""] as const,
};

export function useHubsQuery(search?: string, enabled = true) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: hubEntityKeys.list(search),
    queryFn: () => fetchHubs({ page: 1, limit: 100, search: search || undefined }),
    enabled: !!accessToken && enabled,
    staleTime: 60_000,
    // Why: dropdowns must pick up hubs created after an earlier visit; global staleTime
    // alone would keep serving the old list (TanStack Query refetchOnMount).
    refetchOnMount: "always",
  });
}
