import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { PaginatedListParams, PaginationMeta } from "@/features/shared/api/types";
import type { Client } from "../types";

export async function fetchClients(params: PaginatedListParams = {}) {
  const response = await apiClient.get("/clients", {
    // Backend pagination max is 100 (validation/common.ts).
    params: { limit: 100, ...params },
  });
  return unwrapData<{ clients: Client[]; pagination: PaginationMeta }>(
    response.data,
  );
}
