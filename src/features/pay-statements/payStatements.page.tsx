import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getRentalDeposit,
  listRentals,
} from "@/features/rentals/api/rentals.api";
import { useRentalDuesQuery } from "@/features/rentals/hooks/useRentalsQuery";
import { useRidersQuery } from "@/features/shared/entities";
import {
  DataTable,
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  SearchBar,
  StatusBadge,
  inputClass,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { getErrorMessage } from "@/features/shared/api/client";
import { emptyToNull } from "@/features/shared/utils/formValues";
import { notifyError } from "@/features/shared/utils/notify";
import type {
  ManualDeductionLineType,
  PayStatement,
} from "./api/payStatements.api";
import { usePayStatementMutations } from "./hooks/usePayStatementMutations";
import {
  usePayStatementDetailQuery,
  usePayStatementsListQuery,
} from "./hooks/usePayStatementsQuery";

type ManualDeductionRow = {
  lineType: ManualDeductionLineType;
  amount: string;
  description: string;
  depositId: string;
};

function outstandingNumber(value: string | number | null | undefined) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

const emptyDeductionRow = (): ManualDeductionRow => ({
  lineType: "OTHER_DEDUCTION",
  amount: "",
  description: "",
  depositId: "",
});

const PAYABLE_STATUSES = new Set(["PAYABLE"]);

const STATUS_FILTERS = [
  "",
  "DRAFT",
  "PENDING_APPROVAL",
  "PAYABLE",
  "APPROVED",
  "PAID",
  "FAILED",
  "RECONCILED",
  "REVERSED",
] as const;

function money(value: string | number | null | undefined) {
  if (value == null || value === "") return "—";
  const raw = String(value);
  const num = Number(raw);
  if (!Number.isFinite(num)) return raw;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function rentalOptionLabel(rental: {
  id: string;
  rentalNumber?: string | null;
  status?: string | null;
}) {
  const number = rental.rentalNumber || rental.id.slice(0, 8);
  return rental.status ? `${number} · ${rental.status}` : number;
}

export default function PayStatementsPage() {
  const { canWrite } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [riderId, setRiderId] = useState("");
  const [listRentalId, setListRentalId] = useState("");
  const [status, setStatus] = useState("");
  const [generateOpen, setGenerateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [generateForm, setGenerateForm] = useState({
    riderId: "",
    rentalId: "",
    periodStart: "",
    grossCredits: "",
    earningsReference: "",
    notes: "",
    manualDeductions: [] as ManualDeductionRow[],
  });
  const [payForm, setPayForm] = useState({
    paymentMethod: "UPI" as
      | "CASH"
      | "UPI"
      | "CARD"
      | "BANK_TRANSFER"
      | "CHEQUE"
      | "OTHER",
    referenceNumber: "",
    notes: "",
  });
  const [statementDepositId, setStatementDepositId] = useState("");
  const [statementDepositLoading, setStatementDepositLoading] = useState(false);

  const ridersQuery = useRidersQuery();
  const listQuery = usePayStatementsListQuery(
    page,
    20,
    search,
    riderId,
    listRentalId,
    status,
  );
  const detailQuery = usePayStatementDetailQuery(detailId);
  const { generateMutation, payMutation } = usePayStatementMutations();
  const generateRentalsQuery = useQuery({
    queryKey: ["rentals", "for-pay-statement-generate", generateForm.riderId],
    queryFn: () =>
      listRentals({ riderId: generateForm.riderId, page: 1, limit: 50 }),
    enabled: generateOpen && generateForm.riderId.length > 0,
  });
  const listRentalsQuery = useQuery({
    queryKey: ["rentals", "for-pay-statement-list", riderId],
    queryFn: () => listRentals({ riderId, page: 1, limit: 50 }),
    enabled: riderId.length > 0,
  });
  const generateDuesQuery = useRentalDuesQuery(
    generateOpen && generateForm.rentalId ? generateForm.rentalId : null,
  );
  const generateOutstanding = outstandingNumber(
    generateDuesQuery.data?.rentalDue?.outstandingAmount,
  );
  const hasOpenDue = generateOutstanding > 0;

  const statements = listQuery.data?.payStatements ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;
  const riders = ridersQuery.data?.riders ?? [];
  const generateRentals = generateRentalsQuery.data?.rentals ?? [];
  const filterRentals = listRentalsQuery.data?.rentals ?? [];

  useEffect(() => {
    let cancelled = false;

    async function resolveStatementDeposit(nextRentalId: string) {
      if (!nextRentalId) {
        setStatementDepositId("");
        setGenerateForm((prev) => ({
          ...prev,
          manualDeductions: prev.manualDeductions.map((row) =>
            row.lineType === "DEPOSIT_DEDUCTION"
              ? { ...row, depositId: "" }
              : row,
          ),
        }));
        return;
      }

      setStatementDepositLoading(true);
      try {
        const view = await getRentalDeposit(nextRentalId);
        if (cancelled) return;
        const resolvedId = view.deposit?.id ?? "";
        if (!resolvedId) {
          notifyError("No deposit found for the selected rental");
        }
        setStatementDepositId(resolvedId);
        setGenerateForm((prev) => ({
          ...prev,
          manualDeductions: prev.manualDeductions.map((row) =>
            row.lineType === "DEPOSIT_DEDUCTION"
              ? { ...row, depositId: resolvedId }
              : row,
          ),
        }));
      } catch (error) {
        if (cancelled) return;
        notifyError(getErrorMessage(error, "Failed to load rental deposit"));
        setStatementDepositId("");
        setGenerateForm((prev) => ({
          ...prev,
          manualDeductions: prev.manualDeductions.map((row) =>
            row.lineType === "DEPOSIT_DEDUCTION"
              ? { ...row, depositId: "" }
              : row,
          ),
        }));
      } finally {
        if (!cancelled) setStatementDepositLoading(false);
      }
    }

    void resolveStatementDeposit(generateForm.rentalId);
    return () => {
      cancelled = true;
    };
  }, [generateForm.rentalId]);

  const columns = useMemo<DataTableColumn<PayStatement>[]>(
    () => [
      {
        id: "number",
        header: "Statement",
        cell: (row) => row.statementNumber,
      },
      {
        id: "period",
        header: "Period",
        cell: (row) =>
          `${row.periodStart?.slice(0, 10) || "—"} → ${row.periodEnd?.slice(0, 10) || "—"}`,
      },
      {
        id: "gross",
        header: "Gross",
        numeric: true,
        cell: (row) => money(row.grossCredits),
      },
      {
        id: "net",
        header: "Net payable",
        numeric: true,
        cell: (row) => money(row.netPayable),
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => <StatusBadge status={row.status} />,
      },
    ],
    [],
  );

  const closeGenerate = () => {
    setStatementDepositLoading(false);
    setGenerateOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Pay statements"
        description="Generate weekly rider pay statements and record payouts."
        actions={
          canWrite ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setGenerateForm({
                  riderId: riderId || "",
                  rentalId: listRentalId || "",
                  periodStart: "",
                  grossCredits: "",
                  earningsReference: "",
                  notes: "",
                  manualDeductions: [],
                });
                setStatementDepositId("");
                setGenerateOpen(true);
              }}
            >
              Generate statement
            </button>
          ) : null
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_200px_200px_160px]">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search statements…"
        />
        <Field label="Rider">
          <select
            className={inputClass}
            value={riderId}
            onChange={(e) => {
              setRiderId(e.target.value);
              setListRentalId("");
              setPage(1);
            }}
          >
            <option value="">All riders</option>
            {riders.map((rider) => (
              <option key={rider.id} value={rider.id}>
                {rider.fullName}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Rental">
          <select
            className={inputClass}
            value={listRentalId}
            onChange={(e) => {
              setListRentalId(e.target.value);
              setPage(1);
            }}
            disabled={!riderId || listRentalsQuery.isLoading}
          >
            <option value="">
              {!riderId
                ? "Select a rider first"
                : listRentalsQuery.isLoading
                  ? "Loading rentals…"
                  : "All rentals"}
            </option>
            {filterRentals.map((rental) => (
              <option key={rental.id} value={rental.id}>
                {rentalOptionLabel(rental)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select
            className={inputClass}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            {STATUS_FILTERS.map((value) => (
              <option key={value || "all"} value={value}>
                {value || "All statuses"}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {listQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={statements}
            rowKey={(row) => row.id}
            onRowClick={(row) => setDetailId(row.id)}
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={setPage}
            itemLabel="statements"
          />
        </>
      )}

      <EntityFormDialog
        open={generateOpen}
        title="Generate pay statement"
        onClose={closeGenerate}
      >
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!generateForm.rentalId.trim()) {
              notifyError("Select a rental for this pay statement");
              return;
            }
            if (statementDepositLoading) {
              notifyError("Wait for the rental deposit to finish loading");
              return;
            }
            const incompleteDeposit = generateForm.manualDeductions.find(
              (row) =>
                row.lineType === "DEPOSIT_DEDUCTION" && !row.depositId.trim(),
            );
            if (incompleteDeposit) {
              notifyError(
                "Selected rental has no deposit for deposit deductions",
              );
              return;
            }
            const rentWithoutDue = generateForm.manualDeductions.find(
              (row) => row.lineType === "RENT_DEDUCTION" && !hasOpenDue,
            );
            if (rentWithoutDue) {
              notifyError("No open rental due for a rent deduction");
              return;
            }
            const manualDeductions = generateForm.manualDeductions
              .filter(
                (row) =>
                  row.amount.trim().length > 0 &&
                  row.description.trim().length > 0,
              )
              .map((row) => ({
                lineType: row.lineType,
                amount: row.amount.trim(),
                description: row.description.trim(),
                ...(row.lineType === "DEPOSIT_DEDUCTION"
                  ? { depositId: row.depositId.trim() }
                  : {}),
                ...(row.lineType === "RENT_DEDUCTION"
                  ? { rentalId: generateForm.rentalId }
                  : {}),
              }));
            try {
              const result = await generateMutation.mutateAsync({
                riderId: generateForm.riderId,
                rentalId: generateForm.rentalId,
                periodStart: generateForm.periodStart,
                cycle: "WEEKLY",
                grossCredits: generateForm.grossCredits.trim(),
                earningsReference: emptyToNull(generateForm.earningsReference),
                notes: emptyToNull(generateForm.notes),
                ...(manualDeductions.length > 0 ? { manualDeductions } : {}),
              });
              closeGenerate();
              setDetailId(result.payStatement.id);
            } catch {
              // mutation notifies
            }
          }}
        >
          <FormSection title="Weekly cycle">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rider">
                <select
                  className={inputClass}
                  value={generateForm.riderId}
                  onChange={(e) => {
                    const nextRiderId = e.target.value;
                    setStatementDepositId("");
                    setGenerateForm((prev) => ({
                      ...prev,
                      riderId: nextRiderId,
                      rentalId: "",
                      manualDeductions: prev.manualDeductions.map((row) =>
                        row.lineType === "DEPOSIT_DEDUCTION"
                          ? { ...row, depositId: "" }
                          : row,
                      ),
                    }));
                  }}
                  required
                >
                  <option value="">Select rider</option>
                  {riders.map((rider) => (
                    <option key={rider.id} value={rider.id}>
                      {rider.fullName}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Rental">
                <select
                  className={inputClass}
                  value={generateForm.rentalId}
                  onChange={(e) =>
                    setGenerateForm((prev) => ({
                      ...prev,
                      rentalId: e.target.value,
                    }))
                  }
                  disabled={
                    !generateForm.riderId || generateRentalsQuery.isLoading
                  }
                  required
                >
                  <option value="">
                    {!generateForm.riderId
                      ? "Select a rider first"
                      : generateRentalsQuery.isLoading
                        ? "Loading rentals…"
                        : "Select rental"}
                  </option>
                  {generateRentals.map((rental) => (
                    <option key={rental.id} value={rental.id}>
                      {rentalOptionLabel(rental)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Period start">
                <input
                  type="date"
                  className={inputClass}
                  value={generateForm.periodStart}
                  onChange={(e) =>
                    setGenerateForm((prev) => ({
                      ...prev,
                      periodStart: e.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field label="Gross credits">
                <input
                  className={inputClass}
                  value={generateForm.grossCredits}
                  onChange={(e) =>
                    setGenerateForm((prev) => ({
                      ...prev,
                      grossCredits: e.target.value,
                    }))
                  }
                  placeholder="e.g. 5000.00"
                  required
                />
              </Field>
              <Field label="Earnings reference">
                <input
                  className={inputClass}
                  value={generateForm.earningsReference}
                  onChange={(e) =>
                    setGenerateForm((prev) => ({
                      ...prev,
                      earningsReference: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
            {generateForm.rentalId ? (
              <p className="text-xs text-muted-foreground">
                {statementDepositLoading
                  ? "Loading deposit for selected rental…"
                  : statementDepositId
                    ? "Deposit linked to selected rental."
                    : "No deposit found for selected rental."}
              </p>
            ) : null}
            <Field label="Notes">
              <textarea
                className={inputClass}
                rows={2}
                value={generateForm.notes}
                onChange={(e) =>
                  setGenerateForm((prev) => ({
                    ...prev,
                    notes: e.target.value,
                  }))
                }
              />
            </Field>
          </FormSection>

          <FormSection title="Manual deductions (optional)">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Generate does not deduct rent automatically. Add a Rent line
                when this statement should collect rent. Deposit deductions use
                the statement rental’s deposit. Deposit deductions use only the
                refundable amount.
                {!generateForm.rentalId
                  ? " Select a rental before adding rent or deposit deductions."
                  : generateDuesQuery.isLoading
                    ? " Loading outstanding due…"
                    : hasOpenDue
                      ? ` Outstanding due: ${money(generateOutstanding)}.`
                      : " No open outstanding due."}
              </p>
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() =>
                  setGenerateForm((prev) => ({
                    ...prev,
                    manualDeductions: [
                      ...prev.manualDeductions,
                      emptyDeductionRow(),
                    ],
                  }))
                }
              >
                Add deduction
              </button>
            </div>
            {generateForm.manualDeductions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No deductions.</p>
            ) : (
              <div className="space-y-3">
                {generateForm.manualDeductions.map((row, index) => (
                  <div
                    key={`deduction-${index}`}
                    className="grid gap-2 border-b border-border/60 pb-3 sm:grid-cols-[140px_1fr_1fr_auto]"
                  >
                    <Field label="Type">
                      <select
                        className={inputClass}
                        value={row.lineType}
                        onChange={(e) => {
                          const nextType = e.target
                            .value as ManualDeductionLineType;
                          if (
                            nextType === "DEPOSIT_DEDUCTION" &&
                            !generateForm.rentalId
                          ) {
                            notifyError(
                              "Select a rental before adding a deposit deduction",
                            );
                            return;
                          }
                          if (
                            nextType === "RENT_DEDUCTION" &&
                            !generateForm.rentalId
                          ) {
                            notifyError(
                              "Select a rental before adding a rent deduction",
                            );
                            return;
                          }
                          if (nextType === "RENT_DEDUCTION" && !hasOpenDue) {
                            notifyError("No open rental due for a rent deduction");
                            return;
                          }
                          setGenerateForm((prev) => ({
                            ...prev,
                            manualDeductions: prev.manualDeductions.map(
                              (item, i) =>
                                i === index
                                  ? {
                                      ...item,
                                      lineType: nextType,
                                      depositId:
                                        nextType === "DEPOSIT_DEDUCTION"
                                          ? statementDepositId
                                          : "",
                                    }
                                  : item,
                            ),
                          }));
                        }}
                      >
                        <option value="OTHER_DEDUCTION">Other</option>
                        <option
                          value="RENT_DEDUCTION"
                          disabled={!generateForm.rentalId || !hasOpenDue}
                        >
                          Rent
                        </option>
                        <option
                          value="DEPOSIT_DEDUCTION"
                          disabled={!generateForm.rentalId}
                        >
                          Deposit
                        </option>
                      </select>
                    </Field>
                    <Field label="Amount">
                      <input
                        className={inputClass}
                        value={row.amount}
                        onChange={(e) =>
                          setGenerateForm((prev) => ({
                            ...prev,
                            manualDeductions: prev.manualDeductions.map(
                              (item, i) =>
                                i === index
                                  ? { ...item, amount: e.target.value }
                                  : item,
                            ),
                          }))
                        }
                        required
                      />
                    </Field>
                    <Field label="Description">
                      <input
                        className={inputClass}
                        value={row.description}
                        onChange={(e) =>
                          setGenerateForm((prev) => ({
                            ...prev,
                            manualDeductions: prev.manualDeductions.map(
                              (item, i) =>
                                i === index
                                  ? { ...item, description: e.target.value }
                                  : item,
                            ),
                          }))
                        }
                        required
                      />
                    </Field>
                    <button
                      type="button"
                      className="btn-ghost self-end px-2 py-1 text-xs text-destructive"
                      onClick={() =>
                        setGenerateForm((prev) => ({
                          ...prev,
                          manualDeductions: prev.manualDeductions.filter(
                            (_item, i) => i !== index,
                          ),
                        }))
                      }
                    >
                      Remove
                    </button>
                    {row.lineType === "DEPOSIT_DEDUCTION" ? (
                      <p className="sm:col-span-4 text-xs text-muted-foreground">
                        {statementDepositLoading
                          ? "Resolving deposit…"
                          : row.depositId
                            ? "Using deposit for the selected rental."
                            : "No deposit available for the selected rental."}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </FormSection>

          <div className="flex justify-end">
            <FormActions
              onCancel={closeGenerate}
              loading={
                generateMutation.isPending || statementDepositLoading
              }
              submitLabel="Generate"
            />
          </div>
        </form>
      </EntityFormDialog>

      <EntityFormDialog
        open={!!detailId}
        title={
          detail ? `Statement ${detail.statementNumber}` : "Pay statement"
        }
        onClose={() => {
          setDetailId(null);
          setPayOpen(false);
        }}
      >
        {detailQuery.isLoading || !detail ? (
          <LoadingSkeleton />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <p>
                <span className="text-muted-foreground">Status:</span>{" "}
                <StatusBadge status={detail.status} />
              </p>
              <p>
                <span className="text-muted-foreground">Rider:</span>{" "}
                {detail.rider?.fullName || detail.riderId}
              </p>
              <p>
                <span className="text-muted-foreground">Rental:</span>{" "}
                {detail.rental?.rentalNumber || detail.rentalId || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Period:</span>{" "}
                {detail.periodStart?.slice(0, 10)} →{" "}
                {detail.periodEnd?.slice(0, 10)}
              </p>
              <p>
                <span className="text-muted-foreground">Gross:</span>{" "}
                {money(detail.grossCredits)}
              </p>
              <p>
                <span className="text-muted-foreground">Deductions:</span>{" "}
                {money(detail.totalDeductions)}
              </p>
              <p>
                <span className="text-muted-foreground">Net payable:</span>{" "}
                {money(detail.netPayable)}
              </p>
            </div>

            <FormSection title="Lines">
              {(detail.lines ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No lines.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {(detail.lines ?? []).map((line) => (
                    <li
                      key={line.id}
                      className="flex justify-between gap-3 border-b border-border/50 pb-2"
                    >
                      <span>
                        {line.lineType} · {line.direction} ·{" "}
                        {money(line.amount)}
                        {line.description ? ` — ${line.description}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </FormSection>

            {canWrite && PAYABLE_STATUSES.has(detail.status) ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setPayForm({
                      paymentMethod: "UPI",
                      referenceNumber: "",
                      notes: "",
                    });
                    setPayOpen(true);
                  }}
                >
                  Record payment
                </button>
              </div>
            ) : null}
          </div>
        )}
      </EntityFormDialog>

      <EntityFormDialog
        open={payOpen}
        title="Record payment"
        onClose={() => setPayOpen(false)}
      >
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!detailId) return;
            try {
              await payMutation.mutateAsync({
                id: detailId,
                payload: {
                  paymentMethod: payForm.paymentMethod,
                  referenceNumber: emptyToNull(payForm.referenceNumber),
                  notes: emptyToNull(payForm.notes),
                },
              });
              setPayOpen(false);
            } catch {
              // mutation notifies
            }
          }}
        >
          <Field label="Payment method">
            <select
              className={inputClass}
              value={payForm.paymentMethod}
              onChange={(e) =>
                setPayForm((prev) => ({
                  ...prev,
                  paymentMethod: e.target.value as typeof prev.paymentMethod,
                }))
              }
              required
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
              value={payForm.referenceNumber}
              onChange={(e) =>
                setPayForm((prev) => ({
                  ...prev,
                  referenceNumber: e.target.value,
                }))
              }
            />
          </Field>
          <Field label="Notes">
            <textarea
              className={inputClass}
              rows={2}
              value={payForm.notes}
              onChange={(e) =>
                setPayForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </Field>
          <div className="flex justify-end">
            <FormActions
              onCancel={() => setPayOpen(false)}
              loading={payMutation.isPending}
              submitLabel="Pay"
            />
          </div>
        </form>
      </EntityFormDialog>
    </div>
  );
}
