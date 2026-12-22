import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import {
  approveApproval,
  rejectApproval,
  type ApprovalDecisionPayload,
} from "../api/approvals.api";
import { approvalKeys } from "./useApprovalsQuery";

export function useApprovalMutations() {
  const queryClient = useQueryClient();

  const invalidate = async (id: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: approvalKeys.all }),
      queryClient.invalidateQueries({ queryKey: approvalKeys.detail(id) }),
      queryClient.invalidateQueries({ queryKey: ["rentals"] }),
    ]);
  };

  return {
    approveMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload?: ApprovalDecisionPayload;
      }) => approveApproval(id, payload ?? {}),
      onSuccess: async (result, variables) => {
        await invalidate(variables.id);
        notifySuccess(
          result.rental.rentalNumber
            ? `Approved — rental ${result.rental.rentalNumber} created. Deploy a vehicle from rental detail.`
            : "Approval granted — deploy a vehicle from rental detail.",
        );
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to approve request")),
    }),
    rejectMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload?: ApprovalDecisionPayload;
      }) => rejectApproval(id, payload ?? {}),
      onSuccess: async (_result, variables) => {
        await invalidate(variables.id);
        notifySuccess("Approval request rejected");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to reject request")),
    }),
  };
}
