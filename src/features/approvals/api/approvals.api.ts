import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { PaginatedListParams, PaginationMeta } from "@/features/shared/api/types";
import type { Rental } from "@/features/shared/entities";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
export type ApprovalType = "RENTAL_DEPOSIT_SHORTFALL";

export type ApprovalActor = {
  id: string;
  phoneNumber: string;
  staffProfile?: { fullName: string } | null;
};

export type ApprovalPayload = {
  rentalType?: string;
  riderId?: string | null;
  clientId?: string | null;
  hubId?: string;
  rateCardId?: string;
  startDate?: string;
  notes?: string | null;
  reason?: string;
  deposit?: {
    amount?: string;
    paymentMethod?: string;
    payerType?: string;
    reference?: string | null;
  };
};

export type ApprovalRequest = {
  id: string;
  type: ApprovalType | string;
  status: ApprovalStatus | string;
  payload: ApprovalPayload;
  requestedById: string;
  requestedAt: string;
  decidedById?: string | null;
  decidedAt?: string | null;
  decisionNote?: string | null;
  rentalId?: string | null;
  createdAt?: string;
  requestedBy?: ApprovalActor | null;
  decidedBy?: ApprovalActor | null;
};

export type ApprovalDecisionPayload = {
  note?: string;
};

export async function listApprovals(
  params: PaginatedListParams & {
    status?: ApprovalStatus;
    type?: ApprovalType;
  } = {},
) {
  const response = await apiClient.get("/approvals", { params });
  return unwrapData<{
    approvals: ApprovalRequest[];
    pagination: PaginationMeta;
  }>(response.data);
}

export async function getApproval(id: string) {
  const response = await apiClient.get(`/approvals/${id}`);
  return unwrapData<{ approval: ApprovalRequest }>(response.data).approval;
}

export async function approveApproval(
  id: string,
  payload: ApprovalDecisionPayload = {},
) {
  const response = await apiClient.post(`/approvals/${id}/approve`, payload);
  return unwrapData<{ approval: ApprovalRequest; rental: Rental }>(
    response.data,
  );
}

export async function rejectApproval(
  id: string,
  payload: ApprovalDecisionPayload = {},
) {
  const response = await apiClient.post(`/approvals/${id}/reject`, payload);
  return unwrapData<{ approval: ApprovalRequest }>(response.data);
}
