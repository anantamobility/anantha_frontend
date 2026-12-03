import type { Client, ClientContract, Collection, RentalDue } from "@/features/shared/entities";
import {
  EntityFormDialog,
  FormSection,
  LoadingSkeleton,
  StatusBadge,
} from "@/features/shared/components/common";
import { toDateInput } from "@/features/shared/utils/formValues";
import { moneyToInput } from "../constants";

type ClientDetailPanelProps = {
  open: boolean;
  onClose: () => void;
  detailLoading: boolean;
  detail: Client | null;
  canWrite: boolean;
  detailDues: RentalDue[];
  detailCollections: Collection[];
  financeLoading: boolean;
  onAddContract: () => void;
  onEditContract: (contract: ClientContract) => void;
};

export function ClientDetailPanel({
  open,
  onClose,
  detailLoading,
  detail,
  canWrite,
  detailDues,
  detailCollections,
  financeLoading,
  onAddContract,
  onEditContract,
}: ClientDetailPanelProps) {
  return (
    <EntityFormDialog
      open={open}
      title={detail ? `Client — ${detail.name}` : "Client"}
      onClose={onClose}
    >
      {detailLoading ? (
        <LoadingSkeleton />
      ) : detail ? (
        <div className="space-y-5">
          <FormSection title="Details">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Code</dt>
                <dd>{detail.clientCode || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge
                    status={detail.isActive ? "ACTIVE" : "INACTIVE"}
                  />
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Company</dt>
                <dd>{detail.companyName || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Contact</dt>
                <dd>{detail.contactPerson || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>{detail.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{detail.phoneNumber || "—"}</dd>
              </div>
            </dl>
          </FormSection>

          <FormSection title="Contracts">
            {canWrite ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-ghost px-1 py-0.5 text-xs"
                  onClick={onAddContract}
                >
                  Add contract
                </button>
              </div>
            ) : null}
            {(detail.contracts ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No contracts yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3 font-medium">Number</th>
                      <th className="py-2 pr-3 font-medium">Start</th>
                      <th className="py-2 pr-3 font-medium">Vehicles</th>
                      <th className="py-2 pr-3 font-medium">Daily rate</th>
                      <th className="py-2 pr-3 font-medium">Billing</th>
                      <th className="py-2 font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {(detail.contracts ?? []).map((contract) => (
                      <tr
                        key={contract.id}
                        className="border-b border-border/60"
                      >
                        <td className="py-2 pr-3">{contract.contractNumber}</td>
                        <td className="py-2 pr-3">
                          {toDateInput(contract.startDate) || "—"}
                        </td>
                        <td className="py-2 pr-3">{contract.vehicleCount}</td>
                        <td className="py-2 pr-3">
                          {moneyToInput(contract.dailyRate) || "—"}
                        </td>
                        <td className="py-2 pr-3">
                          {contract.billingFrequency}
                        </td>
                        <td className="py-2 text-right">
                          {canWrite ? (
                            <button
                              type="button"
                              className="btn-ghost px-1 py-0.5 text-xs"
                              onClick={() => onEditContract(contract)}
                            >
                              Edit
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </FormSection>

          <FormSection title="Dues">
            {financeLoading ? (
              <LoadingSkeleton />
            ) : detailDues.length === 0 ? (
              <p className="text-sm text-muted-foreground">No dues yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-2 font-medium">Due date</th>
                      <th className="py-2 pr-2 font-medium">Period</th>
                      <th className="py-2 pr-2 font-medium">Due</th>
                      <th className="py-2 pr-2 font-medium">Outstanding</th>
                      <th className="py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailDues.map((due) => (
                      <tr key={due.id} className="border-b border-border/60">
                        <td className="py-2 pr-2">
                          {due.dueDate?.slice(0, 10) || "—"}
                        </td>
                        <td className="py-2 pr-2">
                          {due.periodStart?.slice(0, 10) || "—"} →{" "}
                          {due.periodEnd?.slice(0, 10) || "—"}
                        </td>
                        <td className="py-2 pr-2">
                          {moneyToInput(due.amountDue) || "—"}
                        </td>
                        <td className="py-2 pr-2">
                          {moneyToInput(due.outstandingAmount) || "—"}
                        </td>
                        <td className="py-2">
                          <StatusBadge status={due.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </FormSection>

          <FormSection title="Collections">
            {financeLoading ? (
              <LoadingSkeleton />
            ) : detailCollections.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No collections yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-2 font-medium">Received</th>
                      <th className="py-2 pr-2 font-medium">Amount</th>
                      <th className="py-2 pr-2 font-medium">Method</th>
                      <th className="py-2 font-medium">Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailCollections.map((row) => (
                      <tr key={row.id} className="border-b border-border/60">
                        <td className="py-2 pr-2">
                          {row.receivedAt?.slice(0, 10) || "—"}
                        </td>
                        <td className="py-2 pr-2">
                          {moneyToInput(row.amount) || "—"}
                        </td>
                        <td className="py-2 pr-2">{row.paymentMethod}</td>
                        <td className="py-2">{row.referenceNumber || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </FormSection>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Client not found.</p>
      )}
    </EntityFormDialog>
  );
}