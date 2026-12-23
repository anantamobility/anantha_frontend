import { useMemo, useState } from "react";
import {
  DataTable,
  EntityFormDialog,
  Field,
  FormActions,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  StatusBadge,
  inputClass,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { useAuth } from "@/features/shared/context/authContext";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { formatMoney } from "@/features/shared/utils/money";
import type { ApprovalRequest, ApprovalStatus } from "./api/approvals.api";
import { useApprovalMutations } from "./hooks/useApprovalMutations";
import {
  useApprovalDetailQuery,
  useApprovalsListQuery,
} from "./hooks/useApprovalsQuery";

function actorLabel(row: ApprovalRequest) {
  return (
    row.requestedBy?.staffProfile?.fullName ||
    row.requestedBy?.phoneNumber ||
    row.requestedById
  );
}

export default function ApprovalsPage() {
  const { user } = useAuth();
  const { isAdmin, canAccessModule } = useRbac();
  const canReadQueue = canAccessModule("approval");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ApprovalStatus | "">("PENDING");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const listQuery = useApprovalsListQuery(page, 20, status, canReadQueue);
  const detailQuery = useApprovalDetailQuery(detailId, canReadQueue);
  const { approveMutation, rejectMutation } = useApprovalMutations();

  const approvals = listQuery.data?.approvals ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;
  const isRequester =
    Boolean(user?.phoneNumber) &&
    detail?.requestedBy?.phoneNumber === user?.phoneNumber;
  const canDecide =
    isAdmin && detail?.status === "PENDING" && !isRequester;
  const deciding = approveMutation.isPending || rejectMutation.isPending;

  const columns = useMemo<DataTableColumn<ApprovalRequest>[]>(
    () => [
      {
        id: "type",
        header: "Type",
        cell: (row) =>
          row.type === "RENTAL_DEPOSIT_SHORTFALL"
            ? "Rental deposit shortfall"
            : row.type,
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        id: "amount",
        header: "Deposit now",
        cell: (row) => formatMoney(row.payload?.deposit?.amount),
      },
      {
        id: "requestedBy",
        header: "Requested by",
        cell: (row) => actorLabel(row),
      },
      {
        id: "requestedAt",
        header: "Requested",
        cell: (row) =>
          row.requestedAt ? new Date(row.requestedAt).toLocaleString() : "—",
      },
    ],
    [],
  );

  const closeDetail = () => {
    setDetailId(null);
    setNote("");
  };

  if (!canReadQueue) {
    return (
      <div>
        <PageHeader
          title="Approvals"
          description="The approval queue is limited to ADMIN. Supervisors can request a deposit shortfall from rental create; an ADMIN reviews it."
        />
        <p className="text-sm text-muted-foreground">
          You do not have access to the approval queue.
        </p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Approvals"
        description="Review security-deposit shortfall requests. Approval creates the rental; deploy the vehicle from rental detail."
      />

      <div className="mb-4 max-w-xs">
        <select
          className={inputClass}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as ApprovalStatus | "");
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {listQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={approvals}
            rowKey={(row) => row.id}
            emptyTitle="No approval requests"
            emptyDescription="Shortfall requests appear here until they are decided."
            onRowClick={(row) => {
              setDetailId(row.id);
              setNote("");
            }}
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={setPage}
            itemLabel="approvals"
          />
        </>
      )}

      <EntityFormDialog
        open={Boolean(detailId)}
        title="Approval request"
        onClose={closeDetail}
      >
        {detailQuery.isLoading || !detail ? (
          <LoadingSkeleton />
        ) : (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <p>
                Status: <StatusBadge status={detail.status} />
              </p>
              <p>Requested by: {actorLabel(detail)}</p>
              <p>
                Deposit now: {formatMoney(detail.payload?.deposit?.amount)}
              </p>
              <p>
                Method: {detail.payload?.deposit?.paymentMethod || "—"}
              </p>
              <p>Start: {detail.payload?.startDate?.slice(0, 10) || "—"}</p>
              <p>Rental: {detail.rentalId || "Not created yet"}</p>
            </div>
            {detail.payload?.reason ? (
              <p>Reason: {detail.payload.reason}</p>
            ) : null}
            {detail.decisionNote ? <p>Decision: {detail.decisionNote}</p> : null}
            {isRequester && detail.status === "PENDING" ? (
              <p className="text-muted-foreground">
                The requester cannot approve or reject this request.
              </p>
            ) : null}
            {canDecide ? (
              <form
                className="space-y-3"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (!detailId) return;
                  try {
                    await approveMutation.mutateAsync({
                      id: detailId,
                      payload: note.trim() ? { note: note.trim() } : {},
                    });
                    closeDetail();
                  } catch {
                    // mutation notifies
                  }
                }}
              >
                <Field label="Decision note">
                  <input
                    className={inputClass}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Optional"
                  />
                </Field>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={deciding}
                    onClick={async () => {
                      if (!detailId) return;
                      try {
                        await rejectMutation.mutateAsync({
                          id: detailId,
                          payload: note.trim() ? { note: note.trim() } : {},
                        });
                        closeDetail();
                      } catch {
                        // mutation notifies
                      }
                    }}
                  >
                    Reject
                  </button>
                  <FormActions
                    onCancel={closeDetail}
                    loading={deciding}
                    submitLabel="Approve"
                  />
                </div>
              </form>
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={closeDetail}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        )}
      </EntityFormDialog>
    </div>
  );
}
