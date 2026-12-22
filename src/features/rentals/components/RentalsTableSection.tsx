import { useMemo } from "react";
import type { Rental } from "@/features/shared/entities";
import {
  DataTable,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  SearchBar,
  StatusBadge,
  type DataTableColumn,
} from "@/features/shared/components/common";
import type { PaginationMeta } from "@/features/shared/api/types";

type RentalsTableSectionProps = {
  canWrite: boolean;
  isLoading: boolean;
  rentals: Rental[];
  pagination: PaginationMeta | undefined;
  page: number;
  search: string;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onCreateClick: () => void;
  onOpenDetail: (id: string) => void;
  onCloseRental: (id: string) => void;
};

export function RentalsTableSection({
  canWrite,
  isLoading,
  rentals,
  pagination,
  page,
  search,
  onSearchChange,
  onPageChange,
  onCreateClick,
  onOpenDetail,
  onCloseRental,
}: RentalsTableSectionProps) {
  const columns = useMemo<DataTableColumn<Rental>[]>(
    () => [
      {
        id: "number",
        header: "Rental",
        cell: (row) => row.rentalNumber || row.id.slice(0, 8),
      },
      {
        id: "type",
        header: "Type",
        cell: (row) => row.rentalType,
      },
      {
        id: "client",
        header: "Client",
        cell: (row) => row.client?.name || "—",
      },
      {
        id: "rider",
        header: "Rider",
        cell: (row) => row.rider?.fullName || "—",
      },
      {
        id: "hub",
        header: "Hub",
        cell: (row) => row.hub?.name || "—",
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        id: "actions",
        header: "",
        cell: (row) =>
          canWrite && row.status === "ACTIVE" ? (
            <div
              className="flex flex-wrap gap-2"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs text-destructive hover:bg-destructive/10"
                onClick={() => onCloseRental(row.id)}
              >
                Close
              </button>
            </div>
          ) : null,
      },
    ],
    [canWrite, onCloseRental],
  );

  return (
    <>
      <PageHeader
        title="Rentals"
        description="Create a rental, then deploy a vehicle from rental detail."
        actions={
          canWrite ? (
            <button
              type="button"
              className="btn-primary"
              onClick={onCreateClick}
            >
              Create rental
            </button>
          ) : null
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search rentals…"
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rentals}
            rowKey={(row) => row.id}
            onRowClick={(row) => onOpenDetail(row.id)}
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={onPageChange}
            itemLabel="rentals"
          />
        </>
      )}
    </>
  );
}
