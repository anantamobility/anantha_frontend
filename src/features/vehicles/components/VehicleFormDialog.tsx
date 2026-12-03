import type { Hub } from "@/features/shared/entities";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import type { VehicleFormState } from "../vehicleForm";

type VehicleFormDialogProps = {
  open: boolean;
  editing: boolean;
  form: VehicleFormState;
  hubs: Hub[];
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  setField: <K extends keyof VehicleFormState>(
    key: K,
    value: VehicleFormState[K],
  ) => void;
};

export function VehicleFormDialog({
  open,
  editing,
  form,
  hubs,
  loading,
  onClose,
  onSubmit,
  setField,
}: VehicleFormDialogProps) {
  return (
    <EntityFormDialog
      open={open}
      title={editing ? "Edit vehicle" : "Create vehicle"}
      onClose={onClose}
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <FormSection title="Identity">
          <Field label="Registration number *">
            <input
              className={inputClass}
              value={form.registrationNumber}
              onChange={(e) => setField("registrationNumber", e.target.value)}
              required
              maxLength={15}
              title="e.g. KA01AB1234 (spaces/hyphens OK)"
              style={{ textTransform: "uppercase" }}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Hub">
              <select
                className={inputClass}
                value={form.hubId}
                onChange={(e) => setField("hubId", e.target.value)}
              >
                <option value="">Unassigned</option>
                {hubs.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="VIN">
              <input
                className={inputClass}
                value={form.vin}
                onChange={(e) => setField("vin", e.target.value)}
              />
            </Field>
            <Field label="Make">
              <input
                className={inputClass}
                value={form.make}
                onChange={(e) => setField("make", e.target.value)}
              />
            </Field>
            <Field label="Model">
              <input
                className={inputClass}
                value={form.model}
                onChange={(e) => setField("model", e.target.value)}
              />
            </Field>
            <Field label="Year">
              <input
                type="number"
                className={inputClass}
                value={form.year}
                onChange={(e) => setField("year", e.target.value)}
              />
            </Field>
            <Field label="Color">
              <input
                className={inputClass}
                value={form.color}
                onChange={(e) => setField("color", e.target.value)}
              />
            </Field>
            <Field label="Acquired at">
              <input
                type="date"
                className={inputClass}
                value={form.acquiredAt}
                onChange={(e) => setField("acquiredAt", e.target.value)}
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

        <FormSection title="Classification">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Vehicle category">
              <input
                className={inputClass}
                value={form.vehicleCategory}
                onChange={(e) => setField("vehicleCategory", e.target.value)}
              />
            </Field>
            <Field label="Vehicle type">
              <input
                className={inputClass}
                value={form.vehicleType}
                onChange={(e) => setField("vehicleType", e.target.value)}
              />
            </Field>
            <Field label="Registration type">
              <input
                className={inputClass}
                value={form.registrationType}
                onChange={(e) => setField("registrationType", e.target.value)}
                placeholder="commercial / private"
              />
            </Field>
            <Field label="Ownership type">
              <input
                className={inputClass}
                value={form.ownershipType}
                onChange={(e) => setField("ownershipType", e.target.value)}
                placeholder="owned / leased / financed"
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Battery & charging">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Battery type">
              <input
                className={inputClass}
                value={form.batteryType}
                onChange={(e) => setField("batteryType", e.target.value)}
              />
            </Field>
            <Field label="Battery capacity">
              <input
                type="number"
                className={inputClass}
                value={form.batteryCapacity}
                onChange={(e) => setField("batteryCapacity", e.target.value)}
              />
            </Field>
            <Field label="Battery number">
              <input
                className={inputClass}
                value={form.batteryNumber}
                onChange={(e) => setField("batteryNumber", e.target.value)}
              />
            </Field>
            <Field label="Battery model">
              <input
                className={inputClass}
                value={form.batteryModelNumber}
                onChange={(e) => setField("batteryModelNumber", e.target.value)}
              />
            </Field>
            <Field label="Battery brand">
              <input
                className={inputClass}
                value={form.batteryBrand}
                onChange={(e) => setField("batteryBrand", e.target.value)}
              />
            </Field>
            <Field label="Nominal range">
              <input
                type="number"
                className={inputClass}
                value={form.nominalRange}
                onChange={(e) => setField("nominalRange", e.target.value)}
              />
            </Field>
            <Field label="Charging options">
              <input
                className={inputClass}
                value={form.chargingOptions}
                onChange={(e) => setField("chargingOptions", e.target.value)}
                placeholder="slow | fast"
              />
            </Field>
            <Field label="Charger provided">
              <select
                className={inputClass}
                value={form.chargerProvided}
                onChange={(e) =>
                  setField(
                    "chargerProvided",
                    e.target.value as VehicleFormState["chargerProvided"],
                  )
                }
              >
                <option value="">Unknown</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
          </div>
        </FormSection>

        <FormSection title="Tyres">
          <Field label="Number of tyres">
            <input
              type="number"
              className={inputClass}
              value={form.noOfTyres}
              onChange={(e) => setField("noOfTyres", e.target.value)}
            />
          </Field>
          <div className="space-y-2">
            {form.tyres.map((tyre, index) => (
              <div
                key={index}
                className="grid grid-cols-2 gap-2 rounded-lg border border-border p-2"
              >
                {(["position", "size", "serialNumber", "brand"] as const).map((key) => (
                  <Field key={key} label={key}>
                    <input
                      className={inputClass}
                      value={String(tyre[key] ?? "")}
                      onChange={(e) => {
                        const next = [...form.tyres];
                        next[index] = { ...next[index], [key]: e.target.value };
                        setField("tyres", next);
                      }}
                    />
                  </Field>
                ))}
                <button
                  type="button"
                  className="col-span-2 text-left text-xs text-destructive"
                  onClick={() =>
                    setField(
                      "tyres",
                      form.tyres.filter((_, i) => i !== index),
                    )
                  }
                >
                  Remove tyre
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-ghost px-1 py-0.5 text-xs"
              onClick={() =>
                setField("tyres", [
                  ...form.tyres,
                  { position: "", size: "", serialNumber: "", brand: "" },
                ])
              }
            >
              Add tyre
            </button>
          </div>
        </FormSection>

        <FormSection title="Lifecycle dates">
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["dateOfPurchase", "Purchase"],
                ["dateOfDelivery", "Delivery"],
                ["dateOfRegistration", "Registration"],
                ["dateOfOperation", "Operation"],
                ["warrantyStartDate", "Warranty start"],
                ["warrantyEndDate", "Warranty end"],
                ["telematicsExpiryDate", "Telematics expiry"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  type="date"
                  className={inputClass}
                  value={form[key]}
                  onChange={(e) => setField(key, e.target.value)}
                />
              </Field>
            ))}
          </div>
        </FormSection>

        <FormSection title="Finance">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Loan provider">
              <input
                className={inputClass}
                value={form.loanProvider}
                onChange={(e) => setField("loanProvider", e.target.value)}
              />
            </Field>
            <Field label="EMI amount">
              <input
                className={inputClass}
                value={form.emiAmount}
                onChange={(e) => setField("emiAmount", e.target.value)}
              />
            </Field>
            <Field label="Tenure (months)">
              <input
                type="number"
                className={inputClass}
                value={form.tenurePeriod}
                onChange={(e) => setField("tenurePeriod", e.target.value)}
              />
            </Field>
            <Field label="EMI due date">
              <input
                type="date"
                className={inputClass}
                value={form.emiDueDate}
                onChange={(e) => setField("emiDueDate", e.target.value)}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Insurance">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Policy number">
              <input
                className={inputClass}
                value={form.insurancePolicyNumber}
                onChange={(e) => setField("insurancePolicyNumber", e.target.value)}
              />
            </Field>
            <Field label="Provider">
              <input
                className={inputClass}
                value={form.insuranceProvider}
                onChange={(e) => setField("insuranceProvider", e.target.value)}
              />
            </Field>
            <Field label="Policy type">
              <input
                className={inputClass}
                value={form.insurancePolicyType}
                onChange={(e) => setField("insurancePolicyType", e.target.value)}
              />
            </Field>
            <Field label="Status">
              <input
                className={inputClass}
                value={form.insuranceStatus}
                onChange={(e) => setField("insuranceStatus", e.target.value)}
              />
            </Field>
            <Field label="Valid from">
              <input
                type="date"
                className={inputClass}
                value={form.insuranceValidFrom}
                onChange={(e) => setField("insuranceValidFrom", e.target.value)}
              />
            </Field>
            <Field label="Valid to">
              <input
                type="date"
                className={inputClass}
                value={form.insuranceValidTo}
                onChange={(e) => setField("insuranceValidTo", e.target.value)}
              />
            </Field>
            <Field label="Premium amount">
              <input
                className={inputClass}
                value={form.insurancePremiumAmount}
                onChange={(e) => setField("insurancePremiumAmount", e.target.value)}
              />
            </Field>
            <Field label="Third party">
              <input
                className={inputClass}
                value={form.insuranceThirdParty}
                onChange={(e) => setField("insuranceThirdParty", e.target.value)}
              />
            </Field>
          </div>
        </FormSection>

        <div className="flex justify-end gap-2 pt-2">
          <FormActions onCancel={onClose} loading={loading} />
        </div>
      </form>
    </EntityFormDialog>
  );
}