import {
  EntityFormDialog,
  Field,
  FormActions,
  inputClass,
} from "@/features/shared/components/common";
import type { Rider } from "@/features/shared/entities";
import type { RiderStatusPayload } from "../api/riders.api";
import { RIDER_STATUSES, type RiderStatusFormState } from "../constants";

type RiderStatusDialogProps = {
  target: Rider | null;
  statusForm: RiderStatusFormState;
  onStatusFormChange: React.Dispatch<React.SetStateAction<RiderStatusFormState>>;
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function RiderStatusDialog({
  target,
  statusForm,
  onStatusFormChange,
  loading,
  onClose,
  onSubmit,
}: RiderStatusDialogProps) {
  return (
    <EntityFormDialog
      open={!!target}
      title={target ? `Rider status — ${target.fullName}` : "Rider status"}
      onClose={onClose}
    >
      <form className="space-y-3" onSubmit={onSubmit}>
        <Field label="Ops status">
          <select
            className={inputClass}
            value={statusForm.status}
            onChange={(e) =>
              onStatusFormChange((p) => ({
                ...p,
                status: e.target.value as RiderStatusPayload["status"],
              }))
            }
          >
            {RIDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
        <p className="text-xs text-muted-foreground">
          Rider employment/ops status. Login account status is under Edit → Account.
        </p>
        <Field label="Reason">
          <input
            className={inputClass}
            value={statusForm.reason}
            onChange={(e) =>
              onStatusFormChange((p) => ({ ...p, reason: e.target.value }))
            }
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={onClose}
            loading={loading}
            submitLabel="Update status"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}