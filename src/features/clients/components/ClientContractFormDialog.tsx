import type { Dispatch, SetStateAction } from "react";
import type { ClientContract, Hub } from "@/features/shared/entities";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import {
  emptyToNull,
  toDateInput,
} from "@/features/shared/utils/formValues";
import type { ClientContractPayload } from "../api/clients.api";
import {
  EMPTY_CONTRACT,
  moneyToInput,
  type ContractFormState,
} from "../constants";

function optionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return Number.parseInt(trimmed, 10);
}

export function contractToForm(
  contract: ClientContract,
): ContractFormState {
  const billingFrequency: ContractFormState["billingFrequency"] =
    contract.billingFrequency === "WEEKLY" ||
    contract.billingFrequency === "FORTNIGHTLY"
      ? contract.billingFrequency
      : "MONTHLY";

  return {
    contractNumber: contract.contractNumber,
    hubId: contract.hubId ?? "",
    riderManagement:
      contract.riderManagement === "AML_MANAGED"
        ? "AML_MANAGED"
        : "CLIENT_MANAGED",
    startDate: toDateInput(contract.startDate),
    endDate: toDateInput(contract.endDate),
    vehicleCount: String(contract.vehicleCount),
    vehicleModels: (contract.vehicleModels ?? []).join(", "),
    dailyRate: moneyToInput(contract.dailyRate),
    securityDeposit: moneyToInput(contract.securityDeposit),
    billingFrequency,
    minBillingDays:
      contract.minBillingDays == null ? "" : String(contract.minBillingDays),
    graceDays: contract.graceDays == null ? "" : String(contract.graceDays),
    paymentTermsDays:
      contract.paymentTermsDays == null
        ? ""
        : String(contract.paymentTermsDays),
    replacementRules: contract.replacementRules ?? "",
    downtimeRules: contract.downtimeRules ?? "",
    damageRecoveryRules: contract.damageRecoveryRules ?? "",
    notes: contract.notes ?? "",
  };
}

export function buildContractPayload(
  form: ContractFormState,
): ClientContractPayload {
  const models = form.vehicleModels
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    contractNumber: form.contractNumber.trim(),
    hubId: form.hubId.trim() ? form.hubId.trim() : null,
    riderManagement: form.riderManagement,
    startDate: form.startDate,
    endDate: form.endDate.trim() ? form.endDate : null,
    vehicleCount: Number.parseInt(form.vehicleCount, 10),
    vehicleModels: models,
    dailyRate: form.dailyRate.trim(),
    securityDeposit: form.securityDeposit.trim()
      ? form.securityDeposit.trim()
      : null,
    billingFrequency: form.billingFrequency,
    minBillingDays: optionalInt(form.minBillingDays),
    graceDays: optionalInt(form.graceDays),
    paymentTermsDays: optionalInt(form.paymentTermsDays),
    replacementRules: emptyToNull(form.replacementRules),
    downtimeRules: emptyToNull(form.downtimeRules),
    damageRecoveryRules: emptyToNull(form.damageRecoveryRules),
    notes: emptyToNull(form.notes),
  };
}

type ClientContractFormDialogProps = {
  open: boolean;
  editingContract: ClientContract | null;
  contractForm: ContractFormState;
  setContractForm: Dispatch<SetStateAction<ContractFormState>>;
  hubs: Hub[];
  onClose: () => void;
  onSubmit: () => void;
  loading: boolean;
};

export function ClientContractFormDialog({
  open,
  editingContract,
  contractForm,
  setContractForm,
  hubs,
  onClose,
  onSubmit,
  loading,
}: ClientContractFormDialogProps) {
  const resetAndClose = () => {
    onClose();
    setContractForm(EMPTY_CONTRACT);
  };

  return (
    <EntityFormDialog
      open={open}
      title={editingContract ? "Edit contract" : "Add contract"}
      onClose={resetAndClose}
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void onSubmit();
        }}
      >
        <FormSection title="Contract">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contract number">
              <input
                className={inputClass}
                value={contractForm.contractNumber}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    contractNumber: e.target.value,
                  }))
                }
                disabled={Boolean(editingContract)}
                required
              />
            </Field>
            <Field label="Hub">
              <select
                className={inputClass}
                value={contractForm.hubId}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    hubId: e.target.value,
                  }))
                }
              >
                <option value="">None</option>
                {hubs.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Rider management">
              <select
                className={inputClass}
                value={contractForm.riderManagement}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    riderManagement: e.target.value as
                      | "CLIENT_MANAGED"
                      | "AML_MANAGED",
                  }))
                }
                required
              >
                <option value="CLIENT_MANAGED">Client managed</option>
                <option value="AML_MANAGED">AML managed</option>
              </select>
            </Field>
            <Field label="Billing frequency">
              <select
                className={inputClass}
                value={contractForm.billingFrequency}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    billingFrequency: e.target.value as
                      | "WEEKLY"
                      | "FORTNIGHTLY"
                      | "MONTHLY",
                  }))
                }
                required
              >
                <option value="WEEKLY">Weekly</option>
                <option value="FORTNIGHTLY">Fortnightly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </Field>
            <Field label="Start date">
              <input
                type="date"
                className={inputClass}
                value={contractForm.startDate}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    startDate: e.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="End date">
              <input
                type="date"
                className={inputClass}
                value={contractForm.endDate}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    endDate: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Vehicle count">
              <input
                type="number"
                min={1}
                className={inputClass}
                value={contractForm.vehicleCount}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    vehicleCount: e.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Vehicle models">
              <input
                className={inputClass}
                value={contractForm.vehicleModels}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    vehicleModels: e.target.value,
                  }))
                }
                placeholder="Comma-separated models"
                required
              />
            </Field>
            <Field label="Daily rate">
              <input
                className={inputClass}
                value={contractForm.dailyRate}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    dailyRate: e.target.value,
                  }))
                }
                placeholder="e.g. 450.00"
                required
              />
            </Field>
            <Field label="Security deposit">
              <input
                className={inputClass}
                value={contractForm.securityDeposit}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    securityDeposit: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Min billing days">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={contractForm.minBillingDays}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    minBillingDays: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Grace days">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={contractForm.graceDays}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    graceDays: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Payment terms days">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={contractForm.paymentTermsDays}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    paymentTermsDays: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <div className="mt-3 grid gap-3">
            <Field label="Replacement rules">
              <textarea
                className={inputClass}
                rows={2}
                value={contractForm.replacementRules}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    replacementRules: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Downtime rules">
              <textarea
                className={inputClass}
                rows={2}
                value={contractForm.downtimeRules}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    downtimeRules: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Damage recovery rules">
              <textarea
                className={inputClass}
                rows={2}
                value={contractForm.damageRecoveryRules}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    damageRecoveryRules: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Notes">
              <textarea
                className={inputClass}
                rows={2}
                value={contractForm.notes}
                onChange={(e) =>
                  setContractForm((prev) => ({
                    ...prev,
                    notes: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
        </FormSection>
        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={() => {
              onClose();
              setContractForm(EMPTY_CONTRACT);
            }}
            loading={loading}
            submitLabel={editingContract ? "Save" : "Create"}
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}