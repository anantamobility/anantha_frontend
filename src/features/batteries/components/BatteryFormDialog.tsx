import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import type { BatteryFormState } from "../batteryForm";

type BatteryFormDialogProps = {
  open: boolean;
  editing: boolean;
  form: BatteryFormState;
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  setField: <K extends keyof BatteryFormState>(
    key: K,
    value: BatteryFormState[K],
  ) => void;
};

export function BatteryFormDialog({
  open,
  editing,
  form,
  loading,
  onClose,
  onSubmit,
  setField,
}: BatteryFormDialogProps) {
  return (
    <EntityFormDialog
      open={open}
      title={editing ? "Edit battery" : "Create battery"}
      onClose={onClose}
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <FormSection title="Identity">
          <Field label="Battery number *">
            <input
              className={inputClass}
              value={form.batteryNumber}
              onChange={(e) => setField("batteryNumber", e.target.value)}
              required={!editing}
              disabled={editing}
              maxLength={100}
            />
          </Field>
          {editing ? (
            <p className="text-helper">Battery number cannot be changed.</p>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand">
              <input
                className={inputClass}
                value={form.brand}
                onChange={(e) => setField("brand", e.target.value)}
                maxLength={100}
              />
            </Field>
            <Field label="Model">
              <input
                className={inputClass}
                value={form.modelNumber}
                onChange={(e) => setField("modelNumber", e.target.value)}
                maxLength={100}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setField("isActive", e.target.checked)}
            />
            Active
          </label>
        </FormSection>
        <div className="flex justify-end gap-2 pt-2">
          <FormActions onCancel={onClose} loading={loading} />
        </div>
      </form>
    </EntityFormDialog>
  );
}
