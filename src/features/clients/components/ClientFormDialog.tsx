import type { Dispatch, SetStateAction } from "react";
import type { Client } from "@/features/shared/entities";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import { EMPTY_CLIENT, type ClientFormState } from "../constants";

type ClientFormDialogProps = {
  open: boolean;
  editing: Client | null;
  form: ClientFormState;
  setForm: Dispatch<SetStateAction<ClientFormState>>;
  onClose: () => void;
  onSubmit: () => void;
  loading: boolean;
};

export function ClientFormDialog({
  open,
  editing,
  form,
  setForm,
  onClose,
  onSubmit,
  loading,
}: ClientFormDialogProps) {
  const resetAndClose = () => {
    onClose();
    setForm(EMPTY_CLIENT);
  };

  return (
    <EntityFormDialog
      open={open}
      title={editing ? "Edit client" : "Add client"}
      onClose={resetAndClose}
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void onSubmit();
        }}
      >
        <FormSection title="Identity">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name">
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </Field>
            <Field label="Client code">
              <input
                className={inputClass}
                value={form.clientCode}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, clientCode: e.target.value }))
                }
                disabled={Boolean(editing)}
                placeholder="Optional unique code"
              />
            </Field>
            <Field label="Company">
              <input
                className={inputClass}
                value={form.companyName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, companyName: e.target.value }))
                }
              />
            </Field>
            <Field label="Contact person">
              <input
                className={inputClass}
                value={form.contactPerson}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    contactPerson: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </Field>
            <Field label="Phone">
              <input
                className={inputClass}
                value={form.phoneNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phoneNumber: e.target.value }))
                }
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                title="Exactly 10 digits"
              />
            </Field>
          </div>
          {!editing ? (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                }
              />
              Active
            </label>
          ) : null}
        </FormSection>
        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={resetAndClose}
            loading={loading}
            submitLabel={editing ? "Save" : "Create"}
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}