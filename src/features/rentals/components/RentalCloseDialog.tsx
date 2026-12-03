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
  includeRefund: false,
  amount: "",
  reference: "",
  reason: "",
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
            depositRefund: form.includeRefund
              ? {
                  amount: form.amount.trim(),
                  reference: emptyToNull(form.reference) ?? undefined,
                  reason: emptyToNull(form.reason) ?? undefined,
                }
              : null,
          };
          await onConfirm(payload);
        }}
      >
        <p className="text-sm text-muted-foreground">
          Closes an ACTIVE rental. Deploy the vehicle in first if one is still
          assigned.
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
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.includeRefund}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                includeRefund: e.target.checked,
              }))
            }
          />
          Refund deposit on close
        </label>
        {form.includeRefund ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Refund amount">
              <input
                className={inputClass}
                value={form.amount}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, amount: e.target.value }))
                }
                required
              />
            </Field>
            <Field label="Reference">
              <input
                className={inputClass}
                value={form.reference}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, reference: e.target.value }))
                }
              />
            </Field>
            <Field label="Reason">
              <input
                className={inputClass}
                value={form.reason}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, reason: e.target.value }))
                }
              />
            </Field>
          </div>
        ) : null}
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
