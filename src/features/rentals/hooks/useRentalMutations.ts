import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import {
  closeRental,
  createCollection,
  createRental,
  createRentalDepositShortfall,
  generateRentalDues,
  receiveRiderDeposit,
  refundRiderDeposit,
  setRentalDueWaiver,
  type CloseRentalPayload,
  type CreateCollectionPayload,
  type CreateRentalPayload,
  type RentalDepositShortfallPayload,
  type ReceiveDepositPayload,
  type RefundDepositPayload,
  type RentalDueWaiverPayload,
} from "../api/rentals.api";
import { rentalKeys } from "./useRentalsQuery";

async function invalidateAll(
  queryClient: ReturnType<typeof useQueryClient>,
  rentalId?: string,
  riderId?: string,
) {
  await queryClient.invalidateQueries({ queryKey: rentalKeys.all });
  const tasks: Promise<unknown>[] = [];
  if (rentalId) {
    tasks.push(
      queryClient.invalidateQueries({ queryKey: rentalKeys.detail(rentalId) }),
      queryClient.invalidateQueries({ queryKey: rentalKeys.dues(rentalId) }),
      queryClient.invalidateQueries({
        queryKey: rentalKeys.collections(rentalId),
      }),
    );
  }
  if (riderId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: rentalKeys.riderDeposit(riderId),
      }),
    );
  }
  tasks.push(
    queryClient.invalidateQueries({
      queryKey: [...rentalKeys.all, "deposit-ledger"],
    }),
  );
  await Promise.all(tasks);
}

export function useRentalMutations() {
  const queryClient = useQueryClient();

  return {
    createMutation: useMutation({
      mutationFn: (payload: CreateRentalPayload) => createRental(payload),
      onSuccess: async () => {
        await invalidateAll(queryClient);
        notifySuccess("Rental created — deploy a vehicle from rental detail");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to create rental")),
    }),
    shortfallMutation: useMutation({
      mutationFn: (payload: RentalDepositShortfallPayload) =>
        createRentalDepositShortfall(payload),
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["approvals"] });
        notifySuccess(
          "Deposit shortfall sent for ADMIN review. The rental is created after an ADMIN approves it.",
        );
      },
      onError: (error) =>
        notifyError(
          getErrorMessage(error, "Failed to request deposit shortfall approval"),
        ),
    }),
    closeMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload?: CloseRentalPayload;
      }) => closeRental(id, payload ?? {}),
      onSuccess: async (_data, variables) => {
        await invalidateAll(queryClient, variables.id);
        notifySuccess("Rental closed");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to close rental")),
    }),
    generateDuesMutation: useMutation({
      mutationFn: ({ id }: { id: string }) => generateRentalDues(id),
      onSuccess: async (result, variables) => {
        await invalidateAll(queryClient, variables.id);
        notifySuccess(
          typeof result.generated === "number"
            ? `Generated ${result.generated} due(s)`
            : "Dues generated",
        );
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to generate dues")),
    }),
    waiverMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: RentalDueWaiverPayload;
      }) => setRentalDueWaiver(id, payload),
      onSuccess: async (_data, variables) => {
        await invalidateAll(queryClient, variables.id);
        notifySuccess("Waiver applied");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to apply waiver")),
    }),
    receiveDepositMutation: useMutation({
      mutationFn: ({
        riderId,
        payload,
      }: {
        riderId: string;
        rentalId?: string;
        payload: ReceiveDepositPayload;
      }) => receiveRiderDeposit(riderId, payload),
      onSuccess: async (_data, variables) => {
        await invalidateAll(queryClient, variables.rentalId, variables.riderId);
        notifySuccess("Deposit received");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to receive deposit")),
    }),
    refundDepositMutation: useMutation({
      mutationFn: ({
        riderId,
        payload,
      }: {
        riderId: string;
        rentalId?: string;
        payload: RefundDepositPayload;
      }) => refundRiderDeposit(riderId, payload),
      onSuccess: async (_data, variables) => {
        await invalidateAll(queryClient, variables.rentalId, variables.riderId);
        notifySuccess("Deposit refunded");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to refund deposit")),
    }),
    createCollectionMutation: useMutation({
      mutationFn: ({
        rentalId: _rentalId,
        payload,
      }: {
        rentalId: string;
        payload: CreateCollectionPayload;
      }) => createCollection(payload),
      onSuccess: async (_data, variables) => {
        await invalidateAll(queryClient, variables.rentalId);
        notifySuccess("Collection recorded");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to record collection")),
    }),
  };
}
