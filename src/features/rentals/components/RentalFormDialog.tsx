import type { Dispatch, FormEvent, SetStateAction } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import type { Client, Hub, RateCard, Rider } from "@/features/shared/entities";
import { formatMoney } from "@/features/shared/utils/money";
import { formatBatteryType } from "@/features/shared/utils/batteryType";
import { formatCollectionPeriod } from "@/features/shared/utils/collectionPeriod";
import type { RentalCreateFormState } from "../constants";
import { moneyNumber } from "../utils";

type Props = {
  open: boolean;
  form: RentalCreateFormState;
  setForm: Dispatch<SetStateAction<RentalCreateFormState>>;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent) => void;
  clients: Client[];
  hubs: Hub[];
  riders: Rider[];
  rateCards: RateCard[];
  clientsLoading: boolean;
  hubsLoading: boolean;
  ridersLoading: boolean;
  rateCardsLoading: boolean;
  requiredDeposit: number;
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

function rateCardFits(card: RateCard | undefined, rentalType: string) {
  return !!card && (!card.rentalType || !rentalType || card.rentalType === rentalType);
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
  rateCards,
  clientsLoading,
  hubsLoading,
  ridersLoading,
  rateCardsLoading,
  requiredDeposit,
  isPending,
}: Props) {
  const selectedClient = clients.find((c) => c.id === form.clientId) ?? null;
  const selectedRateCard =
    rateCards.find((c) => c.id === form.rateCardId) ?? null;
  const selectedRider = riders.find((r) => r.id === form.riderId) ?? null;

  const riderLocked = Boolean(form.riderId);
  const depositAmount = moneyNumber(form.depositAmount);
  const isShortfall = requiredDeposit > 0 && depositAmount < requiredDeposit;

  const activeRiders = riders.filter((rider) => rider.status === "ACTIVE");
  const matchingRateCards = rateCards.filter(
    (c) => c.isActive !== false && rateCardFits(c, form.rentalType),
  );

  function applyRider(riderId: string) {
    if (!riderId) {
      setForm((prev) => ({
        ...prev,
        riderId: "",
        clientId: prev.rentalType === "B2C" ? "" : prev.clientId,
        depositAmount: "",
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
      depositAmount: "",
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
      rateCardId: rateCardFits(
        rateCards.find((c) => c.id === prev.rateCardId),
        rentalType,
      )
        ? prev.rateCardId
        : "",
    }));
  }

  const close = () => onOpenChange(false);

  return (
    <EntityFormDialog open={open} title="Create rental" onClose={close}>
      <p className="mb-3 text-sm text-muted-foreground">
        Rider is required. Period and rates come from the rate card. Collect the
        security deposit here; assign a vehicle later from rental detail.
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
                {ridersLoading
                  ? "Loading riders…"
                  : activeRiders.length
                    ? "Select rider"
                    : "No active riders"}
              </option>
              {activeRiders.map((rider) => (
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
                      rateCardId: rateCardFits(
                        rateCards.find((c) => c.id === prev.rateCardId),
                        rentalType,
                      )
                        ? prev.rateCardId
                        : "",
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
          <Field label="Hub">
            <select
              className={inputClass}
              value={form.hubId}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  hubId: event.target.value,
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
          <p className="mt-1 text-xs text-muted-foreground">
            Vehicle is not assigned on create. After the rental is created or a
            shortfall is approved, deploy an IDLE vehicle from rental detail.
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
                  {card.name} · {formatCollectionPeriod(card.collectionPeriod)}
                  {card.batteryType
                    ? ` · ${formatBatteryType(card.batteryType)}`
                    : ""}
                </option>
              ))}
            </select>
          </Field>
          {selectedRateCard ? (
            <div className="rounded-md border px-3 py-2 text-xs text-muted-foreground">
              <p>
                Period: {formatCollectionPeriod(selectedRateCard.collectionPeriod)}
              </p>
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

        <FormSection title="Security deposit">
          {!form.riderId ? (
            <p className="text-sm text-muted-foreground">
              Select a rider to see the deposit required for this rental.
            </p>
          ) : requiredDeposit <= 0 ? (
            <p className="text-sm text-muted-foreground">
              This rider has no security deposit amount set.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
                <p className="font-medium">
                  Required for this rental: {formatMoney(requiredDeposit)}
                </p>
                <p className="text-muted-foreground">
                  Every rental starts its own security deposit. The server
                  splits it into a kept amount and a refundable amount.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Amount received now"
                  hint={`Collect ${formatMoney(requiredDeposit)} to create the rental directly. A smaller amount sends this rental for ADMIN approval.`}
                >
                  <input
                    className={inputClass}
                    value={form.depositAmount}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        depositAmount: event.target.value,
                      }))
                    }
                    inputMode="decimal"
                    required
                  />
                </Field>
                <Field
                  label="Payment method"
                  hint="Required when an amount is received now."
                >
                  <select
                    className={inputClass}
                    value={form.depositPaymentMethod}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        depositPaymentMethod: event.target
                          .value as RentalCreateFormState["depositPaymentMethod"],
                      }))
                    }
                    disabled={depositAmount <= 0}
                    required={depositAmount > 0}
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">Card</option>
                    <option value="BANK_TRANSFER">Bank transfer</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="OTHER">Other</option>
                  </select>
                </Field>
                {form.rentalType === "B2B" ? (
                  <Field label="Payer">
                    <select
                      className={inputClass}
                      value={form.depositPayerType}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          depositPayerType:
                            event.target.value === "CLIENT" ? "CLIENT" : "RIDER",
                        }))
                      }
                    >
                      <option value="RIDER">Rider</option>
                      <option value="CLIENT">Client</option>
                    </select>
                  </Field>
                ) : null}
                <Field label="Reference">
                  <input
                    className={inputClass}
                    value={form.depositReference}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        depositReference: event.target.value,
                      }))
                    }
                    placeholder="Optional"
                  />
                </Field>
              </div>
              {isShortfall ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    This amount is less than the required{" "}
                    {formatMoney(requiredDeposit)}.
                    Submitting asks an ADMIN to approve the shortfall. The
                    rental is created only after that approval.
                  </p>
                  <Field label="Shortfall reason">
                    <input
                      className={inputClass}
                      value={form.depositReason}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          depositReason: event.target.value,
                        }))
                      }
                      placeholder="Optional"
                    />
                  </Field>
                </>
              ) : null}
            </div>
          )}
        </FormSection>

        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={close}
            loading={isPending}
            submitLabel={isShortfall ? "Request approval" : "Create rental"}
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}
