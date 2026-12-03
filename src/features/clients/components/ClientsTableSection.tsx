import { useMemo } from "react";
import type { Client } from "@/features/shared/entities";
import {
  DataTable,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  SearchBar,
  StatusBadge,
  type DataTableColumn,
} from "@/features/shared/components/common";
import type { useClientsListQuery } from "../hooks/useClientsQuery";
import type { useClientMutations } from "../hooks/useClientMutations";

type ClientsTableSectionProps = {
  canWrite: boolean;
  page: number;
  onPageChange: (page: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  listQuery: ReturnType<typeof useClientsListQuery>;
  onAddClient: () => void;
  onOpenDetail: (clientId: string) => void;
  onEditClient: (row: Client) => void;
  onDeleteRequest: (id: string) => void;
  statusMutation: ReturnType<typeof useClientMutations>["statusMutation"];
};

export function ClientsTableSection({
  canWrite,
  page,
  onPageChange,
  search,
  onSearchChange,
  listQuery,
  onAddClient,
  onOpenDetail,
  onEditClient,
  onDeleteRequest,
  statusMutation,
}: ClientsTableSectionProps) {
  const clients = listQuery.data?.clients ?? [];
  const pagination = listQuery.data?.pagination;

  const columns = useMemo<DataTableColumn<Client>[]>(
    () => [
      { id: "name", header: "Name", cell: (row) => row.name },
      {
        id: "code",
        header: "Code",
        cell: (row) => row.clientCode || "—",
      },
      {
        id: "company",
        header: "Company",
        cell: (row) => row.companyName || "—",
      },
      {
        id: "contact",
        header: "Contact",
        cell: (row) => row.phoneNumber || row.email || "—",
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => (
          <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
        ),
      },
      {
        id: "actions",
        header: "",
        cell: (row) => (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-ghost px-1 py-0.5 text-xs"
              onClick={() => void onOpenDetail(row.id)}
            >
              Open
            </button>
            {canWrite ? (
              <>
                <button
                  type="button"
                  className="btn-ghost px-1 py-0.5 text-xs"
                  onClick={() => void onEditClient(row)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-ghost px-1 py-0.5 text-xs"
                  onClick={() =>
                    statusMutation.mutate({
                      id: row.id,
                      payload: { isActive: !row.isActive },
                    })
                  }
                >
                  {row.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  className="btn-ghost px-1 py-0.5 text-xs text-destructive hover:bg-destructive/10"
                  onClick={() => onDeleteRequest(row.id)}
                >
                  Delete
                </button>
              </>
            ) : null}
          </div>
        ),
      },
    ],
    [canWrite, onDeleteRequest, onEditClient, onOpenDetail, statusMutation],
  );

  return (
    <>
      <PageHeader
        title="Clients"
        description="B2B clients for riders, rentals, and dues."
        actions={
          canWrite ? (
            <button
              type="button"
              className="btn-primary"
              onClick={onAddClient}
            >
              Add client
            </button>
          ) : null
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(value) => {
            onSearchChange(value);
            onPageChange(1);
          }}
          placeholder="Search clients…"
        />
      </div>

      {listQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable columns={columns} rows={clients} rowKey={(row) => row.id} />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={onPageChange}
            itemLabel="clients"
          />
        </>
      )}
    </>
  );
}