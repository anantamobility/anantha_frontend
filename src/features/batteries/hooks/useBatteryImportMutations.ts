import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import { importBatteries, validateBatteryImport } from "../api/batteries.api";
import type { BatteryImportRow } from "../api/batteryImport.types";
import { batteryKeys } from "./useBatteriesQuery";

export function useBatteryImportMutations() {
  const queryClient = useQueryClient();

  return {
    validateMutation: useMutation({
      // Why: the dialog reports validation failures itself.
      mutationFn: (rows: BatteryImportRow[]) => validateBatteryImport(rows),
    }),
    importMutation: useMutation({
      mutationFn: (rows: BatteryImportRow[]) => importBatteries(rows),
      onSuccess: async (result) => {
        if (result.summary.created > 0) {
          await queryClient.invalidateQueries({ queryKey: batteryKeys.all });
        }
        notifySuccess(
          `Import finished: ${result.summary.created} created, ${result.summary.failed} failed`,
        );
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to import batteries")),
    }),
  };
}
