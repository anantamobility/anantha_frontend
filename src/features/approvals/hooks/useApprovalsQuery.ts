import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import {
  getApproval,
  listApprovals,
  type ApprovalStatus,
} from "../api/approvals.api";

export const approvalKeys = {
  all: ["approvals"] as const,
  list: (page: number, limit: number, status: string) =>
    [...approvalKeys.all, "list", page, limit, status] as const,
  detail: (id: string) => [...approvalKeys.all, "detail", id] as const,
};

export function useApprovalsListQuery(
  page: number,
  limit: number,
  status: ApprovalStatus | "",
  enabled = true,
) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: approvalKeys.list(page, limit, status),
    queryFn: () =>
      listApprovals({
        page,
        limit,
        status: status || undefined,
      }),
    enabled: !!accessToken && enabled,
    placeholderData: (prev) => prev,
  });
}

export function useApprovalDetailQuery(id: string | null, enabled = true) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: approvalKeys.detail(id ?? ""),
    queryFn: () => getApproval(id!),
    enabled: !!accessToken && !!id && enabled,
  });
}
