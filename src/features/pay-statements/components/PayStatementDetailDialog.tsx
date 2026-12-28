import { useState } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  LoadingSkeleton,
  StatusBadge,
  inputClass,
} from "@/features/shared/components/common";
import { emptyToNull } from "@/features/shared/utils/formValues";
import { formatIstDate } from "@/features/shared/utils/formatIstDate";
import { usePayStatementMutations } from "../hooks/usePayStatementMutations";
import { usePayStatementDetailQuery } from "../hooks/usePayStatementsQuery";

const PAYABLE_STATUSES = new Set(["PAYABLE"]);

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

type PayStatementDetailDialogProps = {
  statementId: string | null;
  canWrite: boolean;
  onClose: () => void;
};

export function PayStatementDetailDialog({
  statementId,
  canWrite,
  onClose,
}: PayStatementDetailDialogProps) {
  const detailQuery = usePayStatementDetailQuery(statementId);
  const { payMutation } = usePayStatementMutations();
  const [payOpen, setPayOpen] = useState(false);
  const [payForm, setPayForm] = useState({
    paymentMethod: "UPI" as
      | "CASH"
      | "UPI"
      | "CARD"
      | "BANK_TRANSFER"
      | "CHEQUE"
      | "OTHER",
    referenceNumber: "",
  });

  const detail = detailQuery.data;

  return (
    <>
      <EntityFormDialog
        open={!!statementId}
        title={
          detail ? `Statement ${detail.statementNumber}` : "Pay statement"
        }
        onClose={() => {
          setPayOpen(false);
          onClose();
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
                {formatIstDate(detail.periodStart)} →{" "}
                {formatIstDate(detail.periodEnd)}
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

            {detail.paidAt ? (
              <FormSection title="Payment">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <p>
                    <span className="text-muted-foreground">Paid on:</span>{" "}
                    {formatIstDate(detail.paidAt)}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Method:</span>{" "}
                    {detail.paymentMethod || "—"}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Reference:</span>{" "}
                    {detail.referenceNumber || "—"}
                  </p>
                </div>
              </FormSection>
            ) : null}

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
            if (!statementId) return;
            try {
              await payMutation.mutateAsync({
                id: statementId,
                payload: {
                  paymentMethod: payForm.paymentMethod,
                  referenceNumber: emptyToNull(payForm.referenceNumber),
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
          <div className="flex justify-end">
            <FormActions
              onCancel={() => setPayOpen(false)}
              loading={payMutation.isPending}
              submitLabel="Pay"
            />
          </div>
        </form>
      </EntityFormDialog>
    </>
  );
}
