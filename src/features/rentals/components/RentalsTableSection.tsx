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
        cell: (row) => (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="text-xs text-primary"
              onClick={() => onOpenDetail(row.id)}
            >
              Open
            </button>
            {canWrite && row.status === "ACTIVE" ? (
              <button
                type="button"
                className="text-xs text-destructive"
                onClick={() => onCloseRental(row.id)}
              >
                Close
              </button>
            ) : null}
          </div>
        ),
      },
    ],
    [canWrite, onCloseRental, onOpenDetail],
  );

  return (
    <>
      <PageHeader
        title="Rentals"
        description="Create and manage live rentals, dues, and deposits."
        actions={
          canWrite ? (
            <button
              type="button"
              className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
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
          <DataTable columns={columns} rows={rentals} rowKey={(row) => row.id} />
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