import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import {
  createBattery,
  installBattery,
  removeBatteryMovement,
  updateBattery,
  type BatteryCreatePayload,
  type BatteryInstallPayload,
  type BatteryRemovePayload,
  type BatteryUpdatePayload,
} from "../api/batteries.api";
import { batteryKeys } from "./useBatteriesQuery";

export function useBatteryMutations() {
  const queryClient = useQueryClient();
  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: batteryKeys.all });
  };

  return {
    createMutation: useMutation({
      mutationFn: (payload: BatteryCreatePayload) => createBattery(payload),
      onSuccess: async () => {
        await invalidate();
        notifySuccess("Battery created");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to create battery")),
    }),
    updateMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: BatteryUpdatePayload;
      }) => updateBattery(id, payload),
      onSuccess: async () => {
        await invalidate();
        notifySuccess("Battery updated");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to update battery")),
    }),
    installMutation: useMutation({
      mutationFn: (payload: BatteryInstallPayload) => installBattery(payload),
      onSuccess: async () => {
        await invalidate();
        notifySuccess("Battery installed");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to install battery")),
    }),
    removeMutation: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload?: BatteryRemovePayload;
      }) => removeBatteryMovement(id, payload),
      onSuccess: async () => {
        await invalidate();
        notifySuccess("Battery removed");
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to remove battery")),
    }),
  };
}
