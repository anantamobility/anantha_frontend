import { useEffect, useState } from "react";
import { useDeploymentMutations } from "@/features/deployments/hooks/useDeploymentMutations";
import {
  useHubsQuery,
  useVehicleDetailQuery,
  useVehiclesQuery,
} from "@/features/shared/entities";
import {
  hasRequiredBatteries,
  isBatteryType,
} from "@/features/shared/utils/batteryType";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  LoadingSkeleton,
  StatusBadge,
  inputClass,
} from "@/features/shared/components/common";
import { RentalPayStatementsSection } from "@/features/pay-statements/components/RentalPayStatementsSection";
import { emptyToNull } from "@/features/shared/utils/formValues";
import { formatMoney } from "@/features/shared/utils/money";
import {
  INITIAL_COLLECTION_FORM,
  INITIAL_DEPLOY_IN_FORM,
  INITIAL_DEPLOY_OUT_FORM,
  INITIAL_DEPOSIT_FORM,
  type CollectionFormState,
  type DeployInFormState,
  type DeployOutFormState,
  type DepositFormState,
} from "../constants";
import { useRentalDetailQueries } from "../hooks/useRentalDetailQueries";
import type { useRentalMutations } from "../hooks/useRentalMutations";
import {
  activeVehicleLabel,
  depositLedgerDirectionLabel,
  depositLedgerTypeLabel,
  depositRemaining,
  formatDuePeriodLabel,
  idleVehiclesAtHub,
  isClosedRental,
  money,
  moneyNumber,
} from "../utils";
import { SecurityDepositSummary } from "./SecurityDepositSummary";

type RentalDetailQueries = ReturnType<typeof useRentalDetailQueries>;
type RentalMutations = ReturnType<typeof useRentalMutations>;
type DeploymentMutations = ReturnType<typeof useDeploymentMutations>;

type RentalDetailDialogProps = {
  detailId: string | null;
  canWrite: boolean;
  queries: RentalDetailQueries;
  generateDuesMutation: RentalMutations["generateDuesMutation"];
  waiverMutation: RentalMutations["waiverMutation"];
  createCollectionMutation: RentalMutations["createCollectionMutation"];
  receiveDepositMutation: RentalMutations["receiveDepositMutation"];
  refundDepositMutation: RentalMutations["refundDepositMutation"];
  deployOutMutation: DeploymentMutations["deployOutMutation"];
  deployInMutation: DeploymentMutations["deployInMutation"];
  onClose: () => void;
};

export function RentalDetailDialog({
  detailId,
  canWrite,
  queries,
  generateDuesMutation,
  waiverMutation,
  createCollectionMutation,
  receiveDepositMutation,
  refundDepositMutation,
  deployOutMutation,
  deployInMutation,
  onClose,
}: RentalDetailDialogProps) {
  const {
    detailQuery,
    duesQuery,
    collectionsQuery,
    depositQuery,
    depositLedgerQuery,
    deploymentsQuery,
  } = queries;

  const [depositForm, setDepositForm] =
    useState<DepositFormState>(INITIAL_DEPOSIT_FORM);
  const [collectionForm, setCollectionForm] = useState<CollectionFormState>(
    INITIAL_COLLECTION_FORM,
  );
  const [deployOutOpen, setDeployOutOpen] = useState(false);
  const [deployOutForm, setDeployOutForm] =
    useState<DeployOutFormState>(INITIAL_DEPLOY_OUT_FORM);
  const [deployInOpen, setDeployInOpen] = useState(false);
  const [deployInForm, setDeployInForm] =
    useState<DeployInFormState>(INITIAL_DEPLOY_IN_FORM);
  const [waiverPeriodStart, setWaiverPeriodStart] = useState<string | null>(
    null,
  );
  const [waiverDays, setWaiverDays] = useState("");
  const [waiverReason, setWaiverReason] = useState("");

  const rentalDue = duesQuery.data?.rentalDue ?? null;

  useEffect(() => {
    if (!detailId) {
      setCollectionForm(INITIAL_COLLECTION_FORM);
      return;
    }
    const outstanding = rentalDue?.outstandingAmount;
    setCollectionForm({
      ...INITIAL_COLLECTION_FORM,
      amount:
        outstanding != null && outstanding !== ""
          ? String(outstanding)
          : "",
    });
  }, [detailId, rentalDue?.id, rentalDue?.outstandingAmount]);

  // Why: deploy dialogs need hub/vehicle lists independently of the create-rental form.
  const deployLookupsNeeded =
    !!detailId || deployOutOpen || deployInOpen;
  const hubsQuery = useHubsQuery(undefined, deployLookupsNeeded);
  const detail = detailQuery.data;
  const vehiclesQuery = useVehiclesQuery(
    { status: "IDLE", baseLocationId: detail?.hubId },
    deployLookupsNeeded && !!detail?.hubId,
  );
  const deployVehicleQuery = useVehicleDetailQuery(
    deployOutForm.vehicleId,
    deployOutOpen,
  );
  const deployVehicle = deployVehicleQuery.data;
  const deployBatteryType = deployVehicle?.batteryType ?? "";
  const installedBatteryCount = deployVehicle?.activeBatteries?.length ?? 0;
  const deployBatteriesMissing =
    !!deployVehicle?.activeBatteries &&
    isBatteryType(deployBatteryType) &&
    !hasRequiredBatteries(deployBatteryType, installedBatteryCount);

  const activeAssignment = detail?.assignments?.find(
    (row) => row.status === "ACTIVE",
  );
  const rentalClosed = !!detail && isClosedRental(detail.status);
  const idleVehicles = idleVehiclesAtHub(
    vehiclesQuery.data?.vehicles ?? [],
    detail?.hubId ?? "",
  );
  const hubOptions = (() => {
    const hubs = hubsQuery.data?.hubs ?? [];
    if (
      detail?.hubId &&
      detail.hub &&
      !hubs.some((hub) => hub.id === detail.hubId)
    ) {
      return [
        {
          id: detail.hubId,
          name: detail.hub.name,
          hubCode: detail.hub.hubCode ?? "",
        },
        ...hubs,
      ];
    }
    return hubs;
  })();

  const submitDeposit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!detailId || !detail?.riderId) return;
    if (depositForm.mode === "receive") {
      await receiveDepositMutation.mutateAsync({
        rentalId: detailId,
        payload: {
          amount: depositForm.amount.trim(),
          paymentMethod: depositForm.paymentMethod,
          payerType: depositForm.payerType,
          reference: emptyToNull(depositForm.reference),
          reason: emptyToNull(depositForm.reason),
        },
      });
    } else {
      const deductionAmount = depositForm.deductionAmount.trim();
      await refundDepositMutation.mutateAsync({
        rentalId: detailId,
        payload: {
          amount: depositForm.amount.trim(),
          reference: emptyToNull(depositForm.reference),
          reason: emptyToNull(depositForm.reason),
          deduction:
            deductionAmount.length > 0
              ? {
                  amount: deductionAmount,
                  reason: depositForm.deductionReason.trim(),
                }
              : null,
        },
      });
    }
    setDepositForm((prev) => ({
      ...prev,
      amount: "",
      payerType: "RIDER",
      reference: "",
      reason: "",
      deductionAmount: "",
      deductionReason: "",
    }));
  };

  const canManageDeposit =
    canWrite && detail?.status === "ACTIVE" && Boolean(detail.riderId);
  const showDepositPayer =
    detail?.rentalType === "B2B" && Boolean(detail.clientId);
  const depositView = depositQuery.data;
  const depositStillToCollect = depositView
    ? depositRemaining(depositView.deposit.amountRequired, depositView.balance)
    : 0;
  const depositCanRefund = moneyNumber(depositView?.refundable);

  useEffect(() => {
    if (!detailId || !depositView) {
      setDepositForm(INITIAL_DEPOSIT_FORM);
      return;
    }
    setDepositForm((prev) => {
      if (prev.amount !== "") return prev;
      const nextAmount =
        prev.mode === "receive"
          ? depositStillToCollect
          : depositCanRefund;
      return {
        ...prev,
        amount: nextAmount > 0 ? nextAmount.toFixed(2) : "",
      };
    });
  }, [detailId, depositCanRefund, depositStillToCollect, depositView]);

  return (
    <>
      <EntityFormDialog
        open={!!detailId}
        title={
          detail
            ? `Rental ${detail.rentalNumber || detail.id.slice(0, 8)}`
            : "Rental detail"
        }
        onClose={onClose}
      >
        {detailQuery.isLoading || !detail ? (
          <LoadingSkeleton />
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <p>
                <span className="text-muted-foreground">Status:</span>{" "}
                <StatusBadge status={detail.status} />
              </p>
              <p>
                <span className="text-muted-foreground">Type:</span>{" "}
                {detail.rentalType}
              </p>
              <p>
                <span className="text-muted-foreground">Client:</span>{" "}
                {detail.client?.name || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Rider:</span>{" "}
                {detail.rider?.fullName || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Hub:</span>{" "}
                {detail.hub?.name || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Vehicle:</span>{" "}
                {activeVehicleLabel(detail)}
              </p>
              <p>
                <span className="text-muted-foreground">Start:</span>{" "}
                {detail.startDate?.slice(0, 10) || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Deposit required:</span>{" "}
                <span className="tabular-nums">
                  {money(detail.securityDepositRequired)}
                </span>
              </p>
            </div>

            <FormSection title="Deployments">
              <div className="mb-3 flex flex-wrap justify-end gap-2">
                {canWrite && !activeAssignment && !rentalClosed ? (
                  <button
                    type="button"
                    className="btn-secondary py-1.5"
                    onClick={() => {
                      setDeployOutForm({
                        vehicleId: "",
                        reason: "",
                        startOdometer: "",
                      });
                      setDeployOutOpen(true);
                    }}
                  >
                    Deploy out
                  </button>
                ) : null}
                {canWrite && activeAssignment ? (
                  <button
                    type="button"
                    className="btn-secondary py-1.5"
                    onClick={() => {
                      setDeployInForm({
                        inHubId: detail.hubId || "",
                        endOdometer: "",
                        reason: "",
                      });
                      setDeployInOpen(true);
                    }}
                  >
                    Deploy in
                  </button>
                ) : null}
              </div>
              {activeAssignment ? (
                <p className="mb-2 text-sm">
                  Active:{" "}
                  {activeAssignment.vehicle?.registrationNumber ||
                    activeAssignment.vehicleId}
                </p>
              ) : (
                <p className="mb-2 text-sm text-muted-foreground">
                  No active vehicle assignment.
                  {rentalClosed ? "" : " Use Deploy out to assign a vehicle."}
                </p>
              )}
              {deploymentsQuery.isLoading ? (
                <LoadingSkeleton />
              ) : (deploymentsQuery.data?.deployments ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No deployment history.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-2 pr-2">Vehicle</th>
                        <th className="py-2 pr-2">Start</th>
                        <th className="py-2 pr-2">End</th>
                        <th className="py-2 pr-2">Out hub</th>
                        <th className="py-2 pr-2">Reason</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(deploymentsQuery.data?.deployments ?? []).map((row) => (
                        <tr key={row.id} className="border-b border-border/60">
                          <td className="py-2 pr-2">
                            {row.vehicle?.registrationNumber || row.vehicleId}
                          </td>
                          <td className="py-2 pr-2">
                            {row.startDate?.slice(0, 10) || "—"}
                          </td>
                          <td className="py-2 pr-2">
                            {row.endDate?.slice(0, 10) || "—"}
                          </td>
                          <td className="py-2 pr-2">
                            {row.outHub?.name || "—"}
                          </td>
                          <td className="py-2 pr-2">{row.reason || "—"}</td>
                          <td className="py-2">
                            <StatusBadge status={row.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </FormSection>

            <FormSection title="Dues">
              <div className="mb-3 flex justify-end">
                {canWrite && !rentalClosed ? (
                  <button
                    type="button"
                    className="btn-secondary py-1.5"
                    onClick={() =>
                      generateDuesMutation.mutate({ id: detail.id })
                    }
                    disabled={generateDuesMutation.isPending}
                  >
                    Generate dues
                  </button>
                ) : null}
              </div>
              {duesQuery.isLoading ? (
                <LoadingSkeleton />
              ) : !duesQuery.data?.rentalDue ? (
                <p className="text-sm text-muted-foreground">No dues yet.</p>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                    <p>
                      <span className="text-muted-foreground">Due date:</span>{" "}
                      {duesQuery.data.rentalDue.oldestUnpaidPeriodEnd?.slice(0, 10) ||
                        "—"}
                    </p>
                    <p>
                      <span className="text-muted-foreground">
                        Billed through:
                      </span>{" "}
                      {duesQuery.data.rentalDue.billedThrough?.slice(0, 10) ||
                        "—"}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Status:</span>{" "}
                      <StatusBadge status={duesQuery.data.rentalDue.status} />
                    </p>
                    <p>
                      <span className="text-muted-foreground">Amount due:</span>{" "}
                      <span className="tabular-nums">
                        {money(duesQuery.data.rentalDue.amountDue)}
                      </span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">Collected:</span>{" "}
                      <span className="tabular-nums">
                        {money(duesQuery.data.rentalDue.amountCollected)}
                      </span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">Outstanding:</span>{" "}
                      <span className="tabular-nums">
                        {money(duesQuery.data.rentalDue.outstandingAmount)}
                      </span>
                    </p>
                  </div>

                  {(duesQuery.data.periods ?? []).length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No period breakdown yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-border text-muted-foreground">
                            <th className="py-2 pr-2">Period</th>
                            <th className="py-2 pr-2">Gross</th>
                            <th className="py-2 pr-2">Waiver</th>
                            <th className="py-2 pr-2">Net</th>
                            <th className="py-2 pr-2">Paid</th>
                            <th className="py-2 pr-2">Outstanding</th>
                            <th className="py-2 pr-2">Status</th>
                            {canWrite ? <th className="py-2">Waiver</th> : null}
                          </tr>
                        </thead>
                        <tbody>
                          {(duesQuery.data.periods ?? []).map((period) => {
                            const periodKey =
                              typeof period.periodStart === "string"
                                ? period.periodStart
                                : String(period.periodStart);
                            const isEditing = waiverPeriodStart === periodKey;
                            return (
                              <tr
                                key={periodKey}
                                className="border-b border-border/60 align-top"
                              >
                                <td className="py-2 pr-2 whitespace-nowrap">
                                  {formatDuePeriodLabel(
                                    periodKey,
                                    String(period.periodEnd),
                                  )}
                                </td>
                                <td className="py-2 pr-2 tabular-nums">
                                  {money(period.grossAmount)}
                                </td>
                                <td className="py-2 pr-2 tabular-nums">
                                  {money(period.waiverAmount)}
                                  {period.waiverDays
                                    ? ` (${period.waiverDays}d)`
                                    : ""}
                                </td>
                                <td className="py-2 pr-2 tabular-nums">
                                  {money(period.amount)}
                                </td>
                                <td className="py-2 pr-2 tabular-nums">
                                  {money(period.paid)}
                                </td>
                                <td className="py-2 pr-2 tabular-nums">
                                  {money(period.outstanding)}
                                </td>
                                <td className="py-2 pr-2">
                                  {period.status ? (
                                    <StatusBadge status={period.status} />
                                  ) : (
                                    "—"
                                  )}
                                </td>
                                {canWrite ? (
                                  <td className="py-2">
                                    {isEditing ? (
                                      <div className="flex min-w-[180px] flex-col gap-1">
                                        <input
                                          className={inputClass}
                                          type="number"
                                          min={0}
                                          placeholder="Days"
                                          value={waiverDays}
                                          onChange={(e) =>
                                            setWaiverDays(e.target.value)
                                          }
                                        />
                                        <input
                                          className={inputClass}
                                          placeholder="Reason (optional)"
                                          value={waiverReason}
                                          onChange={(e) =>
                                            setWaiverReason(e.target.value)
                                          }
                                        />
                                        <div className="flex gap-1">
                                          <button
                                            type="button"
                                            className="btn-primary px-2 py-1 text-xs"
                                            disabled={waiverMutation.isPending}
                                            onClick={() => {
                                              const days = Number.parseInt(
                                                waiverDays,
                                                10,
                                              );
                                              if (
                                                !Number.isFinite(days) ||
                                                days < 0
                                              )
                                                return;
                                              waiverMutation.mutate(
                                                {
                                                  id: detail.id,
                                                  payload: {
                                                    periodStart: periodKey,
                                                    days,
                                                    reason:
                                                      emptyToNull(waiverReason),
                                                  },
                                                },
                                                {
                                                  onSuccess: () => {
                                                    setWaiverPeriodStart(null);
                                                    setWaiverDays("");
                                                    setWaiverReason("");
                                                  },
                                                },
                                              );
                                            }}
                                          >
                                            Save
                                          </button>
                                          <button
                                            type="button"
                                            className="btn-ghost px-2 py-1 text-xs"
                                            onClick={() => {
                                              setWaiverPeriodStart(null);
                                              setWaiverDays("");
                                              setWaiverReason("");
                                            }}
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        className="btn-ghost px-1 py-0.5 text-xs"
                                        onClick={() => {
                                          setWaiverPeriodStart(periodKey);
                                          setWaiverDays(
                                            String(period.waiverDays ?? 0),
                                          );
                                          setWaiverReason("");
                                        }}
                                      >
                                        Set
                                      </button>
                                    )}
                                  </td>
                                ) : null}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </FormSection>

            <FormSection title="Collections on this rental">
              {canWrite ? (
                rentalDue ? (
                  <form
                    className="mb-4 space-y-3"
                    onSubmit={async (event) => {
                      event.preventDefault();
                      if (!detailId || !rentalDue) return;
                      try {
                        await createCollectionMutation.mutateAsync({
                          rentalId: detailId,
                          payload: {
                            rentalDueId: rentalDue.id,
                            amount: collectionForm.amount.trim(),
                            paymentMethod: collectionForm.paymentMethod,
                            referenceNumber: emptyToNull(
                              collectionForm.referenceNumber,
                            ),
                            notes: emptyToNull(collectionForm.notes),
                          },
                        });
                        setCollectionForm((prev) => ({
                          ...INITIAL_COLLECTION_FORM,
                          paymentMethod: prev.paymentMethod,
                        }));
                      } catch {
                        // mutation notifies
                      }
                    }}
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Amount">
                        <input
                          className={inputClass}
                          value={collectionForm.amount}
                          onChange={(e) =>
                            setCollectionForm((prev) => ({
                              ...prev,
                              amount: e.target.value,
                            }))
                          }
                          required
                        />
                      </Field>
                      <Field label="Payment method">
                        <select
                          className={inputClass}
                          value={collectionForm.paymentMethod}
                          onChange={(e) =>
                            setCollectionForm((prev) => ({
                              ...prev,
                              paymentMethod: e.target
                                .value as typeof prev.paymentMethod,
                            }))
                          }
                        >
                          <option value="CASH">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="CARD">Card</option>
                          <option value="BANK_TRANSFER">Bank transfer</option>
                          <option value="CHEQUE">Cheque</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </Field>
                      <Field label="Reference">
                        <input
                          className={inputClass}
                          value={collectionForm.referenceNumber}
                          onChange={(e) =>
                            setCollectionForm((prev) => ({
                              ...prev,
                              referenceNumber: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>
                    <Field label="Notes">
                      <textarea
                        className={inputClass}
                        rows={2}
                        value={collectionForm.notes}
                        onChange={(e) =>
                          setCollectionForm((prev) => ({
                            ...prev,
                            notes: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="btn-primary disabled:opacity-60"
                        disabled={createCollectionMutation.isPending}
                      >
                        Record collection
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="mb-3 text-sm text-muted-foreground">
                    Generate dues above before recording a collection.
                  </p>
                )
              ) : null}

              {collectionsQuery.isLoading ? (
                <LoadingSkeleton />
              ) : (collectionsQuery.data?.collections ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No collections yet.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {(collectionsQuery.data?.collections ?? []).map((row) => (
                    <li
                      key={row.id}
                      className="flex justify-between gap-3 border-b border-border/50 pb-2"
                    >
                      <span>
                        {money(row.amount)} · {row.paymentMethod}
                        {row.referenceNumber
                          ? ` · ${row.referenceNumber}`
                          : ""}
                      </span>
                      <span className="text-muted-foreground">
                        {row.receivedAt?.slice(0, 10) || "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </FormSection>

            <FormSection title="Security deposit">
              {depositQuery.isError ? (
                <p className="text-sm text-muted-foreground">
                  No deposit record for this rental.
                </p>
              ) : depositQuery.isLoading ? (
                <LoadingSkeleton />
              ) : depositQuery.data ? (
                <div className="space-y-3 text-sm">
                  <SecurityDepositSummary view={depositQuery.data} />
                  {canManageDeposit ? (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Receive adds money up to the required total. Refund and
                        deduction can use only the amount that can be refunded
                        now. The kept amount stays with the company.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={
                            depositForm.mode === "receive"
                              ? "btn-primary py-1.5"
                              : "btn-secondary py-1.5"
                          }
                          onClick={() =>
                            setDepositForm((prev) => ({
                              ...prev,
                              mode: "receive",
                              amount:
                                depositStillToCollect > 0
                                  ? depositStillToCollect.toFixed(2)
                                  : "",
                              deductionAmount: "",
                              deductionReason: "",
                            }))
                          }
                        >
                          Receive more
                        </button>
                        <button
                          type="button"
                          className={
                            depositForm.mode === "refund"
                              ? "btn-primary py-1.5"
                              : "btn-secondary py-1.5"
                          }
                          onClick={() =>
                            setDepositForm((prev) => ({
                              ...prev,
                              mode: "refund",
                              amount:
                                depositCanRefund > 0
                                  ? depositCanRefund.toFixed(2)
                                  : "",
                            }))
                          }
                        >
                          Refund rider
                        </button>
                      </div>

                      <form className="space-y-3" onSubmit={submitDeposit}>
                        <div className="grid grid-cols-2 gap-3">
                          <Field
                            label={
                              depositForm.mode === "receive"
                                ? "Amount received now"
                                : "Amount to refund"
                            }
                            hint={
                              depositForm.mode === "receive"
                                ? depositStillToCollect > 0
                                  ? `You can receive up to ${formatMoney(depositStillToCollect)}.`
                                  : "The required deposit is already held."
                                : depositCanRefund > 0
                                  ? `You can refund up to ${formatMoney(depositCanRefund)}. Deduction, if any, also comes out of this amount.`
                                  : "There is no refundable amount left. The kept amount stays held."
                            }
                          >
                            <input
                              className={inputClass}
                              value={depositForm.amount}
                              onChange={(e) =>
                                setDepositForm((prev) => ({
                                  ...prev,
                                  amount: e.target.value,
                                }))
                              }
                              required
                            />
                          </Field>
                          {depositForm.mode === "receive" ? (
                            <Field label="Payment method">
                              <select
                                className={inputClass}
                                value={depositForm.paymentMethod}
                                onChange={(e) =>
                                  setDepositForm((prev) => ({
                                    ...prev,
                                    paymentMethod: e.target
                                      .value as typeof prev.paymentMethod,
                                  }))
                                }
                              >
                                <option value="CASH">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="CARD">Card</option>
                                <option value="BANK_TRANSFER">
                                  Bank transfer
                                </option>
                                <option value="CHEQUE">Cheque</option>
                                <option value="OTHER">Other</option>
                              </select>
                            </Field>
                          ) : null}
                          {depositForm.mode === "receive" &&
                          showDepositPayer ? (
                            <Field label="Payer">
                              <select
                                className={inputClass}
                                value={depositForm.payerType}
                                onChange={(e) =>
                                  setDepositForm((prev) => ({
                                    ...prev,
                                    payerType: e.target
                                      .value as typeof prev.payerType,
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
                              value={depositForm.reference}
                              onChange={(e) =>
                                setDepositForm((prev) => ({
                                  ...prev,
                                  reference: e.target.value,
                                }))
                              }
                            />
                          </Field>
                          <Field label="Reason">
                            <input
                              className={inputClass}
                              value={depositForm.reason}
                              onChange={(e) =>
                                setDepositForm((prev) => ({
                                  ...prev,
                                  reason: e.target.value,
                                }))
                              }
                            />
                          </Field>
                        </div>
                        {depositForm.mode === "refund" ? (
                          <>
                            <p className="text-sm text-muted-foreground">
                              Refund plus optional deduction cannot exceed{" "}
                              {formatMoney(depositQuery.data.refundable)}. The
                              kept amount of{" "}
                              {formatMoney(depositQuery.data.nonRefundable)}{" "}
                              stays held.
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                              <Field
                                label="Deduction amount (optional)"
                                hint="Use this for damage or dues taken from the refundable amount."
                              >
                                <input
                                  className={inputClass}
                                  value={depositForm.deductionAmount}
                                  onChange={(e) =>
                                    setDepositForm((prev) => ({
                                      ...prev,
                                      deductionAmount: e.target.value,
                                    }))
                                  }
                                />
                              </Field>
                              <Field label="Deduction reason">
                                <input
                                  className={inputClass}
                                  value={depositForm.deductionReason}
                                  onChange={(e) =>
                                    setDepositForm((prev) => ({
                                      ...prev,
                                      deductionReason: e.target.value,
                                    }))
                                  }
                                  required={
                                    depositForm.deductionAmount.trim().length >
                                    0
                                  }
                                />
                              </Field>
                            </div>
                          </>
                        ) : null}
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="btn-primary disabled:opacity-60"
                            disabled={
                              receiveDepositMutation.isPending ||
                              refundDepositMutation.isPending ||
                              (depositForm.mode === "receive" &&
                                depositStillToCollect <= 0) ||
                              (depositForm.mode === "refund" &&
                                depositCanRefund <= 0)
                            }
                          >
                            {depositForm.mode === "receive"
                              ? "Receive deposit"
                              : "Refund rider"}
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : canWrite && detail.status !== "ACTIVE" ? (
                    <p className="text-sm text-muted-foreground">
                      Deposit receive/refund is only available while the rental
                      is ACTIVE.
                    </p>
                  ) : null}

                  <div className="pt-2">
                    <p className="mb-2 text-sm font-medium">Deposit ledger</p>
                    {depositLedgerQuery.isLoading ? (
                      <LoadingSkeleton />
                    ) : (depositLedgerQuery.data?.transactions ?? []).length ===
                      0 ? (
                      <p className="text-sm text-muted-foreground">
                        No deposit movements yet.
                      </p>
                    ) : (
                      <ul className="space-y-2 text-sm">
                        {(depositLedgerQuery.data?.transactions ?? []).map(
                          (tx) => (
                            <li
                              key={tx.id}
                              className="flex justify-between gap-3 border-b border-border/50 pb-2"
                            >
                              <span>
                                {depositLedgerTypeLabel(tx.type)} ·{" "}
                                {depositLedgerDirectionLabel(tx.direction)} ·{" "}
                                {money(tx.amount)}
                                {tx.reference ? ` · ${tx.reference}` : ""}
                                {tx.reason ? ` · ${tx.reason}` : ""}
                              </span>
                              <span className="text-muted-foreground">
                                {tx.createdAt?.slice(0, 10) || "—"}
                              </span>
                            </li>
                          ),
                        )}
                      </ul>
                    )}
                  </div>
                </div>
              ) : null}
            </FormSection>

            {detail.riderId ? (
              <RentalPayStatementsSection
                rentalId={detail.id}
                riderId={detail.riderId}
                rentalLabel={
                  detail.rentalNumber || detail.id.slice(0, 8)
                }
                depositId={depositQuery.data?.deposit?.id ?? ""}
                canWrite={canWrite}
                rentalType={detail.rentalType}
                b2bRiderMgmt={detail.b2bRiderMgmt}
                rentalStatus={detail.status}
              />
            ) : null}
          </div>
        )}
      </EntityFormDialog>

      <EntityFormDialog
        open={deployOutOpen}
        title="Deploy vehicle out"
        onClose={() => setDeployOutOpen(false)}
      >
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!detail) return;
            try {
              await deployOutMutation.mutateAsync({
                rentalId: detail.id,
                vehicleId: deployOutForm.vehicleId,
                outHubId: detail.hubId,
                reason: deployOutForm.reason.trim() || undefined,
                startOdometer: deployOutForm.startOdometer.trim()
                  ? Number.parseInt(deployOutForm.startOdometer, 10)
                  : undefined,
              });
              setDeployOutOpen(false);
            } catch {
              // mutation notifies
            }
          }}
        >
          <Field label="Vehicle">
            <select
              className={inputClass}
              value={deployOutForm.vehicleId}
              onChange={(e) =>
                setDeployOutForm((prev) => ({
                  ...prev,
                  vehicleId: e.target.value,
                }))
              }
              disabled={vehiclesQuery.isLoading}
              required
            >
              <option value="">
                {vehiclesQuery.isLoading
                  ? "Loading vehicles…"
                  : idleVehicles.length
                    ? "Select vehicle"
                    : "No active idle vehicles at this hub"}
              </option>
              {idleVehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.registrationNumber}
                </option>
              ))}
            </select>
          </Field>
          {deployOutForm.vehicleId && deployVehicleQuery.isLoading ? (
            <p className="text-helper">Checking installed batteries…</p>
          ) : deployOutForm.vehicleId &&
            deployVehicle?.activeBatteries &&
            isBatteryType(deployBatteryType) ? (
            <p
              className={
                deployBatteriesMissing
                  ? "text-sm text-destructive"
                  : "text-helper"
              }
            >
              Batteries installed: {installedBatteryCount}. Required:{" "}
              {deployBatteryType === "SINGLE_BATTERY" ? "1" : "1 or 2"}.
              {deployBatteriesMissing
                ? " Install a battery on the Batteries page before deploy-out."
                : ""}
            </p>
          ) : null}
          <Field label="Out hub">
            <input
              className={inputClass}
              value={
                detail?.hub?.name ??
                hubOptions.find((hub) => hub.id === detail?.hubId)?.name ??
                ""
              }
              readOnly
              disabled
            />
          </Field>
          <p className="text-helper">Start time is set by the server.</p>
          <Field label="Start odometer (optional)">
            <input
              type="number"
              min={0}
              className={inputClass}
              value={deployOutForm.startOdometer}
              onChange={(e) =>
                setDeployOutForm((prev) => ({
                  ...prev,
                  startOdometer: e.target.value,
                }))
              }
            />
          </Field>
          <Field label="Reason">
            <input
              className={inputClass}
              value={deployOutForm.reason}
              onChange={(e) =>
                setDeployOutForm((prev) => ({
                  ...prev,
                  reason: e.target.value,
                }))
              }
              maxLength={500}
            />
          </Field>
          <div className="flex justify-end">
            <FormActions
              onCancel={() => setDeployOutOpen(false)}
              loading={deployOutMutation.isPending}
              disabled={deployBatteriesMissing}
              submitLabel="Deploy out"
            />
          </div>
        </form>
      </EntityFormDialog>

      <EntityFormDialog
        open={deployInOpen}
        title="Deploy vehicle in"
        onClose={() => setDeployInOpen(false)}
      >
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!detail || !activeAssignment) return;
            try {
              await deployInMutation.mutateAsync({
                id: activeAssignment.id,
                rentalId: detail.id,
                payload: {
                  inHubId: deployInForm.inHubId,
                  endOdometer: deployInForm.endOdometer.trim()
                    ? Number.parseInt(deployInForm.endOdometer, 10)
                    : undefined,
                  reason: deployInForm.reason.trim() || undefined,
                },
              });
              setDeployInOpen(false);
            } catch {
              // mutation notifies
            }
          }}
        >
          <Field label="In hub">
            <select
              className={inputClass}
              value={deployInForm.inHubId}
              onChange={(e) =>
                setDeployInForm((prev) => ({
                  ...prev,
                  inHubId: e.target.value,
                }))
              }
              required
            >
              <option value="">Select hub</option>
              {hubsQuery.isLoading ? (
                <option value="" disabled>
                  Loading hubs…
                </option>
              ) : null}
              {hubOptions.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="End odometer">
            <input
              type="number"
              min={0}
              className={inputClass}
              value={deployInForm.endOdometer}
              onChange={(e) =>
                setDeployInForm((prev) => ({
                  ...prev,
                  endOdometer: e.target.value,
                }))
              }
            />
          </Field>
          <Field
            label="Reason (optional)"
            hint="A new reason replaces the deploy-out reason. Leave blank to keep it."
          >
            <input
              className={inputClass}
              value={deployInForm.reason}
              onChange={(e) =>
                setDeployInForm((prev) => ({
                  ...prev,
                  reason: e.target.value,
                }))
              }
              maxLength={500}
            />
          </Field>
          <div className="flex justify-end">
            <FormActions
              onCancel={() => setDeployInOpen(false)}
              loading={deployInMutation.isPending}
              submitLabel="Deploy in"
            />
          </div>
        </form>
      </EntityFormDialog>
    </>
  );
}