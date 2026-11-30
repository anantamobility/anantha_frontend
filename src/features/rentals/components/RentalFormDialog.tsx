import type { UseQueryResult } from "@tanstack/react-query";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import type { Client, Hub, Rider, Vehicle } from "@/features/shared/entities";
import type { RentalCreateFormState } from "../constants";

type RentalFormDialogProps = {
  open: boolean;
  form: RentalCreateFormState;
  setForm: React.Dispatch<React.SetStateAction<RentalCreateFormState>>;
  clientsQuery: UseQueryResult<{ clients: Client[] }>;
  hubsQuery: UseQueryResult<{ hubs: Hub[] }>;
  ridersQuery: UseQueryResult<{ riders: Rider[] }>;
  vehiclesQuery: UseQueryResult<{ vehicles: Vehicle[] }>;
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function RentalFormDialog({
  open,
  form,
  setForm,
  clientsQuery,
  hubsQuery,
  ridersQuery,
  vehiclesQuery,
  loading,
  onClose,
  onSubmit,
}: RentalFormDialogProps) {
  // Why: backend create requires ACTIVE rider + IDLE vehicle (409 otherwise).
  const activeRiders = (ridersQuery.data?.riders ?? []).filter(
    (rider) => rider.status === "ACTIVE",
  );
  const idleVehicles = (vehiclesQuery.data?.vehicles ?? []).filter(
    (vehicle) => vehicle.status === "IDLE" || !vehicle.status,
  );

  return (
    <EntityFormDialog open={open} title="Create rental" onClose={onClose}>
      <form className="space-y-4" onSubmit={onSubmit}>
        <FormSection title="Classification">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select
                className={inputClass}
                value={form.rentalType}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    rentalType: e.target.value as "B2C" | "B2B",
                  }))
                }
              >
                <option value="B2C">B2C</option>
                <option value="B2B">B2B</option>
              </select>
            </Field>
            {form.rentalType === "B2C" ? (
              <Field label="B2C mode">
                <select
                  className={inputClass}
                  value={form.b2cMode}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      b2cMode: e.target.value as typeof form.b2cMode,
                    }))
                  }
                >
                  <option value="AML_RIDER">AML rider</option>
                  <option value="INDIVIDUAL_RIDER">Individual rider</option>
                </select>
              </Field>
            ) : (
              <Field label="B2B rider mgmt">
                <select
                  className={inputClass}
                  value={form.b2bRiderMgmt}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      b2bRiderMgmt: e.target.value as typeof form.b2bRiderMgmt,
                    }))
                  }
                >
                  <option value="CLIENT_MANAGED">Client managed</option>
                  <option value="AML_MANAGED">AML managed</option>
                </select>
              </Field>
            )}
            <Field label="Client">
              <select
                className={inputClass}
                value={form.clientId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, clientId: e.target.value }))
                }
                required
              >
                <option value="">Select client</option>
                {(clientsQuery.data?.clients ?? []).map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={form.rentalType === "B2C" ? "Rider *" : "Rider"}>
              <select
                className={inputClass}
                value={form.riderId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, riderId: e.target.value }))
                }
                required={form.rentalType === "B2C"}
              >
                <option value="">Select rider</option>
                {activeRiders.map((rider) => (
                  <option key={rider.id} value={rider.id}>
                    {rider.fullName}
                    {rider.riderCode ? ` (${rider.riderCode})` : ""}
                  </option>
                ))}
              </select>
              {activeRiders.length === 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  No ACTIVE riders — set rider status to ACTIVE first.
                </p>
              ) : null}
            </Field>
            <Field label="Hub">
              <select
                className={inputClass}
                value={form.hubId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, hubId: e.target.value }))
                }
                required
              >
                <option value="">Select hub</option>
                {(hubsQuery.data?.hubs ?? []).map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Vehicle">
              <select
                className={inputClass}
                value={form.vehicleId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, vehicleId: e.target.value }))
                }
                required
              >
                <option value="">Select vehicle</option>
                {idleVehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.registrationNumber}
                  </option>
                ))}
              </select>
              {idleVehicles.length === 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  No IDLE vehicles available for assignment.
                </p>
              ) : null}
            </Field>
          </div>
        </FormSection>

        <FormSection title="Schedule & pricing">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date">
              <input
                type="date"
                className={inputClass}
                value={form.startDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, startDate: e.target.value }))
                }
                required
              />
            </Field>
            <Field label="Expected end">
              <input
                type="date"
                className={inputClass}
                value={form.expectedEndDate}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    expectedEndDate: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Collection period">
              <select
                className={inputClass}
                value={form.collectionPeriod}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    collectionPeriod: e.target
                      .value as typeof form.collectionPeriod,
                  }))
                }
              >
                <option value="WEEKLY">Weekly</option>
                <option value="FORTNIGHTLY">Fortnightly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </Field>
            <Field label="Security deposit">
              <input
                className={inputClass}
                value={form.securityDepositAmount}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    securityDepositAmount: e.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Daily rate">
              <input
                className={inputClass}
                value={form.dailyRate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dailyRate: e.target.value }))
                }
                required
              />
            </Field>
            <Field label="Weekly rate">
              <input
                className={inputClass}
                value={form.weeklyRate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, weeklyRate: e.target.value }))
                }
              />
            </Field>
            <Field label="Fortnightly rate">
              <input
                className={inputClass}
                value={form.fortnightlyRate}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fortnightlyRate: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Monthly rate">
              <input
                className={inputClass}
                value={form.monthlyRate}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    monthlyRate: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Notes">
            <textarea
              className={inputClass}
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              rows={2}
            />
          </Field>
        </FormSection>

        <div className="flex justify-end gap-2">
          <FormActions
            onCancel={onClose}
            loading={loading}
            submitLabel="Create"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}