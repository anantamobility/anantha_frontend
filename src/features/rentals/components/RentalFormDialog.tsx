import type { Dispatch, FormEvent, SetStateAction } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import type {
  Client,
  Hub,
  RateCard,
  Rider,
  Vehicle,
} from "@/features/shared/entities";
import { formatMoney } from "@/features/shared/utils/money";
import { formatBatteryType } from "@/features/shared/utils/batteryType";
import type { RentalCreateFormState } from "../constants";
import { idleVehiclesAtHub } from "../utils";

type Props = {
  open: boolean;
  form: RentalCreateFormState;
  setForm: Dispatch<SetStateAction<RentalCreateFormState>>;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent) => void;
  clients: Client[];
  hubs: Hub[];
  riders: Rider[];
  vehicles: Vehicle[];
  rateCards: RateCard[];
  clientsLoading: boolean;
  hubsLoading: boolean;
  ridersLoading: boolean;
  vehiclesLoading: boolean;
  rateCardsLoading: boolean;
  isPending: boolean;
};

function classificationLabel(form: RentalCreateFormState) {
  if (form.rentalType === "B2C") {
    return `B2C · ${form.b2cMode === "INDIVIDUAL_RIDER" ? "Individual" : "AML rider"}`;
  }
  return `B2B · ${form.b2bRiderMgmt === "AML_MANAGED" ? "AML managed" : "Client managed"}`;
}

function asRentalType(value: string): "B2C" | "B2B" {
  return value === "B2B" ? "B2B" : "B2C";
}

function asB2cMode(value: string | null | undefined): "AML_RIDER" | "INDIVIDUAL_RIDER" {
  return value === "INDIVIDUAL_RIDER" ? "INDIVIDUAL_RIDER" : "AML_RIDER";
}

function asB2bRiderMgmt(
  value: string | null | undefined,
): "CLIENT_MANAGED" | "AML_MANAGED" {
  return value === "AML_MANAGED" ? "AML_MANAGED" : "CLIENT_MANAGED";
}

export function RentalFormDialog({
  open,
  form,
  setForm,
  onOpenChange,
  onSubmit,
  clients,
  hubs,
  riders,
  vehicles,
  rateCards,
  clientsLoading,
  hubsLoading,
  ridersLoading,
  vehiclesLoading,
  rateCardsLoading,
  isPending,
}: Props) {
  const selectedClient = clients.find((c) => c.id === form.clientId) ?? null;
  const selectedRateCard =
    rateCards.find((c) => c.id === form.rateCardId) ?? null;
  const selectedRider = riders.find((r) => r.id === form.riderId) ?? null;

  const riderLocked = Boolean(form.riderId);

  const idleVehicles = idleVehiclesAtHub(vehicles, form.hubId);
  const matchingRateCards = rateCards.filter(
    (c) =>
      c.isActive !== false &&
      (!form.rentalType || c.rentalType === form.rentalType),
  );

  function applyRider(riderId: string) {
    if (!riderId) {
      setForm((prev) => ({
        ...prev,
        riderId: "",
        clientId: prev.rentalType === "B2C" ? "" : prev.clientId,
      }));
      return;
    }
    const rider = riders.find((r) => r.id === riderId);
    if (!rider) {
      setForm((prev) => ({ ...prev, riderId }));
      return;
    }
    const rentalType = asRentalType(rider.rentalType);
    setForm((prev) => ({
      ...prev,
      riderId: rider.id,
      rentalType,
      b2cMode:
        rentalType === "B2C" ? asB2cMode(rider.b2cMode) : prev.b2cMode,
      b2bRiderMgmt:
        rentalType === "B2B"
          ? asB2bRiderMgmt(rider.b2bRiderMgmt)
          : prev.b2bRiderMgmt,
      // Why: B2C must never carry a client UUID into create.
      clientId:
        rentalType === "B2C" ? "" : (rider.clientId ?? prev.clientId),
      // Why: rate card must match rental type; clear when type changes.
      rateCardId:
        prev.rateCardId &&
        rateCards.find((c) => c.id === prev.rateCardId)?.rentalType ===
          rentalType
          ? prev.rateCardId
          : "",
    }));
  }

  const close = () => onOpenChange(false);

  return (
    <EntityFormDialog open={open} title="Create rental" onClose={close}>
      <p className="mb-3 text-sm text-muted-foreground">
        Rider is required. Period and rates come from the rate card; security
        deposit comes from the rider.
      </p>
      <form className="space-y-4" onSubmit={onSubmit}>
        <FormSection title="Parties">
          <Field label="Rider">
            <select
              className={inputClass}
              value={form.riderId}
              onChange={(event) => applyRider(event.target.value)}
              disabled={ridersLoading}
              required
            >
              <option value="">
                {ridersLoading ? "Loading riders…" : "Select rider"}
              </option>
              {riders.map((rider) => (
                <option key={rider.id} value={rider.id}>
                  {rider.fullName}
                  {rider.user?.phoneNumber
                    ? ` · ${rider.user.phoneNumber}`
                    : ""}
                </option>
              ))}
            </select>
          </Field>
          {form.riderId ? (
            <button
              type="button"
              className="btn-ghost px-0 py-0.5 text-xs text-muted-foreground"
              onClick={() => applyRider("")}
            >
              Clear rider
            </button>
          ) : null}

          {riderLocked ? (
            <div className="space-y-1 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <p className="font-medium">{classificationLabel(form)}</p>
              {form.rentalType === "B2B" ? (
                <p className="text-muted-foreground">
                  Client: {selectedClient?.name ?? (form.clientId || "—")}
                </p>
              ) : null}
              <p className="text-muted-foreground">
                Security deposit:{" "}
                {formatMoney(selectedRider?.securityDepositAmount)}
              </p>
              <p className="text-xs text-muted-foreground">
                Classification and deposit come from the rider. Change them on
                Riders, not here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rental type">
                <select
                  className={inputClass}
                  value={form.rentalType}
                  onChange={(event) => {
                    const rentalType = asRentalType(event.target.value);
                    setForm((prev) => ({
                      ...prev,
                      rentalType,
                      rateCardId: "",
                      clientId: rentalType === "B2C" ? "" : prev.clientId,
                    }));
                  }}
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
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        b2cMode: asB2cMode(event.target.value),
                      }))
                    }
                  >
                    <option value="AML_RIDER">AML rider</option>
                    <option value="INDIVIDUAL_RIDER">Individual rider</option>
                  </select>
                </Field>
              ) : (
                <Field label="B2B rider management">
                  <select
                    className={inputClass}
                    value={form.b2bRiderMgmt}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        b2bRiderMgmt: asB2bRiderMgmt(event.target.value),
                      }))
                    }
                  >
                    <option value="CLIENT_MANAGED">Client managed</option>
                    <option value="AML_MANAGED">AML managed</option>
                  </select>
                </Field>
              )}
              {form.rentalType === "B2B" ? (
                <Field label="Client">
                  <select
                    className={inputClass}
                    value={form.clientId}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        clientId: event.target.value,
                      }))
                    }
                    disabled={clientsLoading}
                    required
                  >
                    <option value="">
                      {clientsLoading ? "Loading clients…" : "Select client"}
                    </option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : null}
            </div>
          )}
        </FormSection>

        <FormSection title="Assignment">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Hub">
              <select
                className={inputClass}
                value={form.hubId}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    hubId: event.target.value,
                    vehicleId: "",
                  }))
                }
                disabled={hubsLoading}
                required
              >
                <option value="">
                  {hubsLoading ? "Loading hubs…" : "Select hub"}
                </option>
                {hubs.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Vehicle (IDLE)">
              <select
                className={inputClass}
                value={form.vehicleId}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    vehicleId: event.target.value,
                  }))
                }
                disabled={vehiclesLoading || !form.hubId}
                required
              >
                <option value="">
                  {vehiclesLoading
                    ? "Loading vehicles…"
                    : !form.hubId
                      ? "Select a hub first"
                      : idleVehicles.length
                        ? "Select idle vehicle"
                        : "No idle vehicles at this hub"}
                </option>
                {idleVehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.registrationNumber}
                    {vehicle.model ? ` · ${vehicle.model}` : ""}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Assigned on create. Only IDLE vehicles whose base location matches
            the selected hub are listed. Deploy-out is for later reassignment
            from detail.
          </p>

          <Field label="Rate card">
            <select
              className={inputClass}
              value={form.rateCardId}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  rateCardId: event.target.value,
                }))
              }
              disabled={rateCardsLoading || !form.rentalType}
              required
            >
              <option value="">
                {rateCardsLoading
                  ? "Loading rate cards…"
                  : matchingRateCards.length
                    ? "Select rate card"
                    : "No matching rate cards"}
              </option>
              {matchingRateCards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name} · {card.collectionPeriod ?? "WEEKLY"}
                  {card.batteryType
                    ? ` · ${formatBatteryType(card.batteryType)}`
                    : ""}
                </option>
              ))}
            </select>
          </Field>
          {selectedRateCard ? (
            <div className="rounded-md border px-3 py-2 text-xs text-muted-foreground">
              <p>Period: {selectedRateCard.collectionPeriod ?? "WEEKLY"}</p>
              <p>Battery: {formatBatteryType(selectedRateCard.batteryType)}</p>
              <p>
                Daily {formatMoney(selectedRateCard.dailyRate)} · Weekly{" "}
                {formatMoney(selectedRateCard.weeklyRate)} · Monthly{" "}
                {formatMoney(selectedRateCard.monthlyRate)}
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date">
              <input
                type="date"
                className={inputClass}
                value={form.startDate}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    startDate: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Notes">
              <input
                className={inputClass}
                value={form.notes}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    notes: event.target.value,
                  }))
                }
                placeholder="Optional"
              />
            </Field>
          </div>
        </FormSection>

        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={close}
            loading={isPending}
            submitLabel="Create rental"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}
