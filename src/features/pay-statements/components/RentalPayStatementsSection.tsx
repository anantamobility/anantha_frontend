import { useMemo, useState } from "react";
import {
  DataTable,
  FormSection,
  LoadingSkeleton,
  StatusBadge,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { formatIstDate } from "@/features/shared/utils/formatIstDate";
import type { PayStatement } from "../api/payStatements.api";
import { usePayStatementsListQuery } from "../hooks/usePayStatementsQuery";
import { PayStatementDetailDialog } from "./PayStatementDetailDialog";
import { PayStatementGenerateDialog } from "./PayStatementGenerateDialog";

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

type RentalPayStatementsSectionProps = {
  rentalId: string;
  riderId: string;
  rentalLabel: string;
  depositId: string;
  canWrite: boolean;
  rentalType: string;
  b2bRiderMgmt?: string | null;
  rentalStatus: string;
};

export function RentalPayStatementsSection({
  rentalId,
  riderId,
  rentalLabel,
  depositId,
  canWrite,
  rentalType,
  b2bRiderMgmt,
  rentalStatus,
}: RentalPayStatementsSectionProps) {
  const [generateOpen, setGenerateOpen] = useState(false);
  const [statementId, setStatementId] = useState<string | null>(null);
  const listQuery = usePayStatementsListQuery(
    1,
    20,
    "",
    riderId,
    rentalId,
    "",
  );

  const statements = listQuery.data?.payStatements ?? [];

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
          `${formatIstDate(row.periodStart)} → ${formatIstDate(row.periodEnd)}`,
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

  const canGenerate =
    rentalType === "B2B" && b2bRiderMgmt === "AML_MANAGED";

  if (!canGenerate && statements.length === 0) {
    return (
      <FormSection title="Pay statements">
        <p className="text-sm text-muted-foreground">
          Pay statements are only generated for B2B AML-managed rentals.
        </p>
      </FormSection>
    );
  }

  return (
    <>
      <FormSection title="Pay statements">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Statements for this rental.
          </p>
          {canWrite && canGenerate ? (
            <button
              type="button"
              className="btn-primary py-1.5"
              onClick={() => setGenerateOpen(true)}
            >
              Generate statement
            </button>
          ) : null}
        </div>
        {listQuery.isLoading ? (
          <LoadingSkeleton />
        ) : statements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pay statements yet.</p>
        ) : (
          <DataTable
            columns={columns}
            rows={statements}
            rowKey={(row) => row.id}
            onRowClick={(row) => setStatementId(row.id)}
          />
        )}
      </FormSection>

      <PayStatementGenerateDialog
        open={generateOpen}
        riderId={riderId}
        rentalId={rentalId}
        rentalLabel={rentalLabel}
        depositId={depositId}
        rentalStatus={rentalStatus}
        onClose={() => setGenerateOpen(false)}
        onGenerated={(id) => setStatementId(id)}
      />

      <PayStatementDetailDialog
        statementId={statementId}
        canWrite={canWrite}
        onClose={() => setStatementId(null)}
      />
    </>
  );
}
