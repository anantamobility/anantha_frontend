import {
  EntityFormDialog,
  Field,
  FormActions,
  inputClass,
} from "@/features/shared/components/common";
import type { Vehicle } from "@/features/shared/entities";
import type { VehicleStatusPayload } from "../api/vehicles.api";
import { VEHICLE_STATUSES, type VehicleStatusFormState } from "../constants";

type VehicleStatusDialogProps = {
  target: Vehicle | null;
  statusForm: VehicleStatusFormState;
  onStatusFormChange: React.Dispatch<React.SetStateAction<VehicleStatusFormState>>;
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function VehicleStatusDialog({
  target,
  statusForm,
  onStatusFormChange,
  loading,
  onClose,
  onSubmit,
}: VehicleStatusDialogProps) {
  return (
    <EntityFormDialog
      open={!!target}
      title={
        target ? `Status — ${target.registrationNumber}` : "Vehicle status"
      }
      onClose={onClose}
    >
      <form className="space-y-3" onSubmit={onSubmit}>
        <Field label="Status">
          <select
            className={inputClass}
            value={statusForm.status}
            onChange={(e) =>
              onStatusFormChange((p) => ({
                ...p,
                status: e.target.value as VehicleStatusPayload["status"],
              }))
            }
          >
            {VEHICLE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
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