import { useCallback, useMemo, useState } from "react";
import {
  DataTable,
  EntityFormDialog,
  Field,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  StatusBadge,
  inputClass,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { getErrorMessage } from "@/features/shared/api/client";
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

function isOwnRequest(row: ApprovalRequest, phoneNumber?: string) {
  return Boolean(phoneNumber) && row.requestedBy?.phoneNumber === phoneNumber;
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
  const isRequester = detail
    ? isOwnRequest(detail, user?.phoneNumber)
    : false;
  const canShowDecide = isAdmin && detail?.status === "PENDING";
  const canDecide = canShowDecide && !isRequester;
  const deciding = approveMutation.isPending || rejectMutation.isPending;

  const openDetail = useCallback((id: string) => {
    setDetailId(id);
    setNote("");
  }, []);

  const closeDetail = useCallback(() => {
    setDetailId(null);
    setNote("");
  }, []);

  const decide = useCallback(
    async (
      id: string,
      action: "approve" | "reject",
      ownRequest: boolean,
      payload: { note?: string } = {},
    ) => {
      if (!id || !isAdmin || ownRequest) return;
      try {
        switch (action) {
          case "approve":
            await approveMutation.mutateAsync({ id, payload });
            break;
          case "reject":
            await rejectMutation.mutateAsync({ id, payload });
            break;
          default: {
            const exhaustive: never = action;
            return exhaustive;
          }
        }
        if (detailId === id) closeDetail();
      } catch {
        // mutation notifies
      }
    },
    [approveMutation, closeDetail, detailId, isAdmin, rejectMutation],
  );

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
      {
        id: "actions",
        header: "",
        cell: (row) => {
          const canShowDecideRow = isAdmin && row.status === "PENDING";
          const ownRequest = isOwnRequest(row, user?.phoneNumber);
          return (
            <div
              className="flex flex-wrap items-center gap-2"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              {canShowDecideRow ? (
                <>
                  <button
                    type="button"
                    className="btn-primary px-2 py-1 text-xs disabled:opacity-60"
                    disabled={ownRequest || deciding}
                    title={
                      ownRequest
                        ? "Requester cannot decide their own approval request"
                        : "Approve this request"
                    }
                    onClick={() => {
                      void decide(row.id, "approve", ownRequest);
                    }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn-destructive px-2 py-1 text-xs disabled:opacity-60"
                    disabled={ownRequest || deciding}
                    title={
                      ownRequest
                        ? "Requester cannot decide their own approval request"
                        : "Reject this request"
                    }
                    onClick={() => {
                      void decide(row.id, "reject", ownRequest);
                    }}
                  >
                    Reject
                  </button>
                </>
              ) : null}
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() => openDetail(row.id)}
              >
                View
              </button>
            </div>
          );
        },
      },
    ],
    [decide, deciding, isAdmin, openDetail, user?.phoneNumber],
  );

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
        description="Review security-deposit shortfall requests. Approve or reject PENDING items. Approval creates the rental; deploy the vehicle from rental detail."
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
      ) : listQuery.isError ? (
        <p className="text-sm text-destructive">
          {getErrorMessage(listQuery.error, "Failed to load approval requests")}
        </p>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={approvals}
            rowKey={(row) => row.id}
            emptyTitle="No approval requests"
            emptyDescription="Shortfall requests appear here until they are decided."
            onRowClick={(row) => openDetail(row.id)}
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
        {detailQuery.isLoading ? (
          <LoadingSkeleton />
        ) : detailQuery.isError || !detail ? (
          <p className="text-sm text-destructive">
            {getErrorMessage(
              detailQuery.error,
              "Failed to load this approval request",
            )}
          </p>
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
                The requester cannot approve or reject this request. Another
                ADMIN must decide it.
              </p>
            ) : null}
            {canShowDecide ? (
              <form
                className="space-y-3"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (!detailId) return;
                  await decide(
                    detailId,
                    "approve",
                    isRequester,
                    note.trim() ? { note: note.trim() } : {},
                  );
                }}
              >
                <Field label="Decision note">
                  <input
                    className={inputClass}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Optional"
                    disabled={!canDecide || deciding}
                  />
                </Field>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={deciding}
                    onClick={closeDetail}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-destructive disabled:opacity-60"
                    disabled={!canDecide || deciding}
                    onClick={() => {
                      if (!detailId) return;
                      void decide(
                        detailId,
                        "reject",
                        isRequester,
                        note.trim() ? { note: note.trim() } : {},
                      );
                    }}
                  >
                    {deciding ? "Working…" : "Reject"}
                  </button>
                  <button
                    type="submit"
                    className="btn-primary disabled:opacity-60"
                    disabled={!canDecide || deciding}
                  >
                    {deciding ? "Working…" : "Approve"}
                  </button>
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
