import { useEffect, useState } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  inputClass,
} from "@/features/shared/components/common";
import { emptyToNull } from "@/features/shared/utils/formValues";
import type { CloseRentalPayload } from "../api/rentals.api";

type RentalCloseDialogProps = {
  rentalId: string | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: (payload: CloseRentalPayload) => void | Promise<void>;
};

const EMPTY = {
  notes: "",
};

export function RentalCloseDialog({
  rentalId,
  loading,
  onCancel,
  onConfirm,
}: RentalCloseDialogProps) {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (!rentalId) setForm(EMPTY);
  }, [rentalId]);

  return (
    <EntityFormDialog
      open={!!rentalId}
      title="Close rental"
      onClose={onCancel}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const payload: CloseRentalPayload = {
            notes: emptyToNull(form.notes) ?? undefined,
          };
          await onConfirm(payload);
        }}
      >
        <p className="text-sm text-muted-foreground">
          Return the vehicle, then refund the refundable deposit to 0. Close
          returns 409 while a refundable balance is held. The non-refundable
          amount may remain.
        </p>
        <Field label="Notes (optional)">
          <textarea
            className={inputClass}
            rows={2}
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
          />
        </Field>
        <div className="flex justify-end">
          <FormActions
            onCancel={onCancel}
            loading={loading}
            submitLabel="Close rental"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}
