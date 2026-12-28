import { useState } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import { emptyToNull } from "@/features/shared/utils/formValues";
import { formatMoney } from "@/features/shared/utils/money";
import { notifyError } from "@/features/shared/utils/notify";
import { useRentalDuesQuery } from "@/features/rentals/hooks/useRentalsQuery";
import type { ManualDeductionLineType } from "../api/payStatements.api";
import { usePayStatementMutations } from "../hooks/usePayStatementMutations";

type ManualDeductionRow = {
  lineType: ManualDeductionLineType;
  amount: string;
  description: string;
  depositId: string;
};

const emptyDeductionRow = (): ManualDeductionRow => ({
  lineType: "OTHER_DEDUCTION",
  amount: "",
  description: "",
  depositId: "",
});

function outstandingNumber(value: string | number | null | undefined) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

type PayStatementGenerateDialogProps = {
  open: boolean;
  riderId: string;
  rentalId: string;
  rentalLabel: string;
  depositId: string;
  rentalStatus: string;
  onClose: () => void;
  onGenerated: (statementId: string) => void;
};

export function PayStatementGenerateDialog({
  open,
  riderId,
  rentalId,
  rentalLabel,
  depositId,
  rentalStatus,
  onClose,
  onGenerated,
}: PayStatementGenerateDialogProps) {
  const canDeductDeposit = !!depositId && rentalStatus === "ACTIVE";
  const { generateMutation } = usePayStatementMutations();
  const duesQuery = useRentalDuesQuery(open ? rentalId : null);
  const outstanding = outstandingNumber(
    duesQuery.data?.rentalDue?.outstandingAmount,
  );
  const hasOpenDue = outstanding > 0;
  const [form, setForm] = useState({
    periodStart: "",
    grossCredits: "",
    earningsReference: "",
    notes: "",
    manualDeductions: [] as ManualDeductionRow[],
  });

  const resetAndClose = () => {
    setForm({
      periodStart: "",
      grossCredits: "",
      earningsReference: "",
      notes: "",
      manualDeductions: [],
    });
    onClose();
  };

  return (
    <EntityFormDialog
      open={open}
      title="Generate pay statement"
      onClose={resetAndClose}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!riderId || !rentalId) {
            notifyError("Rider and rental are required");
            return;
          }
          const incompleteDeposit = form.manualDeductions.find(
            (row) =>
              row.lineType === "DEPOSIT_DEDUCTION" &&
              (!canDeductDeposit || !row.depositId.trim()),
          );
          if (incompleteDeposit) {
            notifyError(
              "Deposit deductions need an active rental with a deposit",
            );
            return;
          }
          const rentWithoutDue = form.manualDeductions.find(
            (row) => row.lineType === "RENT_DEDUCTION" && !hasOpenDue,
          );
          if (rentWithoutDue) {
            notifyError("No open rental due for a rent deduction");
            return;
          }
          const manualDeductions = form.manualDeductions
            .filter(
              (row) =>
                row.amount.trim().length > 0 &&
                row.description.trim().length > 0,
            )
            .map((row) => ({
              lineType: row.lineType,
              amount: row.amount.trim(),
              description: row.description.trim(),
              rentalId,
              ...(row.lineType === "DEPOSIT_DEDUCTION"
                ? { depositId: row.depositId.trim() }
                : {}),
            }));
          try {
            const result = await generateMutation.mutateAsync({
              riderId,
              rentalId,
              periodStart: form.periodStart,
              cycle: "WEEKLY",
              grossCredits: form.grossCredits.trim(),
              earningsReference: emptyToNull(form.earningsReference),
              notes: emptyToNull(form.notes),
              ...(manualDeductions.length > 0 ? { manualDeductions } : {}),
            });
            resetAndClose();
            onGenerated(result.payStatement.id);
          } catch {
            // mutation notifies
          }
        }}
      >
        <FormSection title="Weekly cycle">
          <p className="text-sm text-muted-foreground">
            Rental: {rentalLabel}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Period start">
              <input
                type="date"
                className={inputClass}
                value={form.periodStart}
                onChange={(e) =>
                  setForm((prev) => ({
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
                value={form.grossCredits}
                onChange={(e) =>
                  setForm((prev) => ({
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
                value={form.earningsReference}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    earningsReference: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Notes">
            <textarea
              className={inputClass}
              rows={2}
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </Field>
        </FormSection>

        <FormSection title="Manual deductions (optional)">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Generate does not deduct rent automatically. Add a Rent line when
              this statement should collect rent. Deposit deductions add to
              this rental’s deposit, up to the required total, while the
              rental is active.
              {duesQuery.isLoading
                ? " Loading outstanding due…"
                : hasOpenDue
                  ? ` Outstanding due: ${formatMoney(outstanding)}.`
                  : " No open outstanding due."}
            </p>
            <button
              type="button"
              className="btn-ghost px-1 py-0.5 text-xs"
              onClick={() =>
                setForm((prev) => ({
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
          {form.manualDeductions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No deductions.</p>
          ) : (
            <div className="space-y-3">
              {form.manualDeductions.map((row, index) => (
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
                          !canDeductDeposit
                        ) {
                          notifyError(
                            "Deposit deductions need an active rental with a deposit",
                          );
                          return;
                        }
                        if (nextType === "RENT_DEDUCTION" && !hasOpenDue) {
                          notifyError("No open rental due for a rent deduction");
                          return;
                        }
                        setForm((prev) => ({
                          ...prev,
                          manualDeductions: prev.manualDeductions.map(
                            (item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    lineType: nextType,
                                    depositId:
                                      nextType === "DEPOSIT_DEDUCTION"
                                        ? depositId
                                        : "",
                                  }
                                : item,
                          ),
                        }));
                      }}
                    >
                      <option value="OTHER_DEDUCTION">Other</option>
                      <option value="RENT_DEDUCTION" disabled={!hasOpenDue}>
                        Rent
                      </option>
                      <option
                        value="DEPOSIT_DEDUCTION"
                        disabled={!canDeductDeposit}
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
                        setForm((prev) => ({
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
                        setForm((prev) => ({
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
                      setForm((prev) => ({
                        ...prev,
                        manualDeductions: prev.manualDeductions.filter(
                          (_item, i) => i !== index,
                        ),
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </FormSection>

        <div className="flex justify-end">
          <FormActions
            onCancel={resetAndClose}
            loading={generateMutation.isPending}
            submitLabel="Generate"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}
