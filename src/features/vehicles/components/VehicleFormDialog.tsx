import { Link } from "react-router-dom";
import type { Vehicle, VehicleActiveBattery } from "@/features/shared/entities";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import {
  BATTERY_TYPES,
  formatBatteryType,
} from "@/features/shared/utils/batteryType";
import type { VehicleFormState } from "../vehicleForm";

type VehicleFormDialogProps = {
  open: boolean;
  editing: boolean;
  form: VehicleFormState;
  vehicle?: Vehicle | null;
  loading: boolean;
  canManageBatteries?: boolean;
  removingBattery?: boolean;
  onRemoveBattery?: (row: VehicleActiveBattery) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  setField: <K extends keyof VehicleFormState>(
    key: K,
    value: VehicleFormState[K],
  ) => void;
};

function formatInstalledAt(value: string) {
  return value ? value.slice(0, 19).replace("T", " ") : "—";
}

export function VehicleFormDialog({
  open,
  editing,
  form,
  vehicle,
  loading,
  canManageBatteries = false,
  removingBattery = false,
  onRemoveBattery,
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
          {editing ? (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <p>
                <span className="text-muted-foreground">Assigned hub</span>
                <br />
                {vehicle?.assignedHub
                  ? `${vehicle.assignedHub.name} (${vehicle.assignedHub.hubCode})`
                  : "Unassigned"}
              </p>
              <p>
                <span className="text-muted-foreground">Base location</span>
                <br />
                {vehicle?.baseLocation
                  ? `${vehicle.baseLocation.name} (${vehicle.baseLocation.hubCode})`
                  : "Unassigned"}
              </p>
            </div>
          ) : (
            <p className="text-helper">
              New vehicles start unassigned. Assign them to a hub from the Hubs
              page.
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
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
            <Field label="Battery type *">
              <select
                className={inputClass}
                value={form.batteryType}
                onChange={(e) =>
                  setField(
                    "batteryType",
                    e.target.value as VehicleFormState["batteryType"],
                  )
                }
                required
              >
                <option value="">Select battery type</option>
                {BATTERY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {formatBatteryType(type)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Battery capacity">
              <input
                className={inputClass}
                maxLength={50}
                value={form.batteryCapacity}
                onChange={(e) => setField("batteryCapacity", e.target.value)}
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
          {editing ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Installed batteries</p>
              {(vehicle?.activeBatteries ?? []).length ? (
                <ul className="space-y-2 text-sm">
                  {(vehicle?.activeBatteries ?? []).map((row) => (
                    <li
                      key={row.id}
                      className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-2"
                    >
                      <div className="space-y-1">
                        <p>
                          Slot {row.slot}: {row.battery.batteryNumber}
                        </p>
                        <p className="text-muted-foreground">
                          Brand: {row.battery.brand || "—"} · Model:{" "}
                          {row.battery.modelNumber || "—"}
                        </p>
                        <p className="text-muted-foreground">
                          Installed: {formatInstalledAt(row.startDate)}
                        </p>
                      </div>
                      {canManageBatteries &&
                      onRemoveBattery &&
                      vehicle?.status !== "DEPLOYED" ? (
                        <button
                          type="button"
                          className="btn-ghost px-1 py-0.5 text-xs"
                          disabled={removingBattery}
                          onClick={() => onRemoveBattery(row)}
                        >
                          Remove
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-helper">No batteries installed.</p>
              )}
              {vehicle?.status === "DEPLOYED" ? (
                <p className="text-helper">
                  This vehicle is deployed. Deploy it in before installing or
                  removing a battery.
                </p>
              ) : (
                <p className="text-helper">
                  Install a spare battery from the{" "}
                  <Link to="/batteries" className="underline">
                    Batteries
                  </Link>{" "}
                  page.
                </p>
              )}
            </div>
          ) : (
            <p className="text-helper">
              Battery number, brand, and model are stored on battery records
              after the vehicle is saved. Add and install batteries from the{" "}
              <Link to="/batteries" className="underline">
                Batteries
              </Link>{" "}
              page.
            </p>
          )}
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