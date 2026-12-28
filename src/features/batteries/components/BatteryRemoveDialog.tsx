import { useEffect, useState } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  inputClass,
} from "@/features/shared/components/common";

type BatteryRemoveTarget = {
  movementId: string;
  batteryNumber: string;
  vehicleLabel: string;
  slot: number;
};

type BatteryRemoveDialogProps = {
  target: BatteryRemoveTarget | null;
  loading: boolean;
  onClose: () => void;
  onRemove: (notes?: string) => Promise<void>;
};

export function BatteryRemoveDialog({
  target,
  loading,
  onClose,
  onRemove,
}: BatteryRemoveDialogProps) {
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!target) setNotes("");
  }, [target]);

  return (
    <EntityFormDialog
      open={!!target}
      title={target ? `Remove ${target.batteryNumber}` : "Remove battery"}
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await onRemove(notes.trim() || undefined);
        }}
      >
        {target ? (
          <p className="text-sm text-muted-foreground">
            Remove from {target.vehicleLabel}, slot {target.slot}. Removal time
            is set by the server.
          </p>
        ) : null}
        <Field label="Notes">
          <input
            className={inputClass}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={onClose}
            loading={loading}
            submitLabel="Remove"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}
