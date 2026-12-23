import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import {
  generatePayStatement,
  payPayStatement,
  type GeneratePayStatementPayload,
  type PayStatementPaymentPayload,
} from "../api/payStatements.api";
import { rentalKeys } from "@/features/rentals/hooks/useRentalsQuery";
import { payStatementKeys } from "./usePayStatementsQuery";

export function usePayStatementMutations() {
  const queryClient = useQueryClient();

  const invalidate = async (id?: string) => {
    await queryClient.invalidateQueries({ queryKey: payStatementKeys.all });
    if (id) {
      await queryClient.invalidateQueries({
        queryKey: payStatementKeys.detail(id),
      });
    }
  };

  const invalidateRentalMoney = async (rentalId?: string | null) => {
    if (!rentalId) return;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: rentalKeys.detail(rentalId) }),
      queryClient.invalidateQueries({ queryKey: rentalKeys.dues(rentalId) }),
      queryClient.invalidateQueries({
        queryKey: rentalKeys.collections(rentalId),
      }),
    ]);
  };

  return {
    generateMutation: useMutation({
      mutationFn: (payload: GeneratePayStatementPayload) =>
        generatePayStatement(payload),
      onSuccess: async (result, variables) => {
        await invalidate(result.payStatement.id);
        await invalidateRentalMoney(
          result.payStatement.rentalId ?? variables.rentalId,
        );
        notifySuccess(
          result.duplicate ? "Existing statement returned" : "Statement generated",
        );
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to generate statement")),
    }),
    payMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: PayStatementPaymentPayload;
      }) => payPayStatement(id, payload),
      onSuccess: async (result, variables) => {
        await invalidate(variables.id);
        notifySuccess(
          result.duplicate ? "Payment already recorded" : "Statement paid",
        );
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to pay statement")),
    }),
  };
}
