import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import { importStaff, validateStaffImport } from "../api/staff.api";
import type { StaffImportRow } from "../api/staffImport.types";
import { staffKeys } from "./useStaffQuery";

export function useStaffImportMutations() {
  const queryClient = useQueryClient();

  return {
    validateMutation: useMutation({
      // Why: the dialog reports validation failures itself.
      mutationFn: (rows: StaffImportRow[]) => validateStaffImport(rows),
    }),
    importMutation: useMutation({
      mutationFn: (rows: StaffImportRow[]) => importStaff(rows),
      onSuccess: async (result) => {
        if (result.summary.created > 0) {
          await queryClient.invalidateQueries({ queryKey: staffKeys.all });
        }
        notifySuccess(
          `Import finished: ${result.summary.created} created, ${result.summary.failed} failed`,
        );
      },
      onError: (error) =>
        notifyError(getErrorMessage(error, "Failed to import staff")),
    }),
  };
}
