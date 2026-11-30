import { useMemo } from "react";
import type { Vehicle } from "@/features/shared/entities";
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

type VehiclesTableSectionProps = {
  canManageMasterData: boolean;
  isLoading: boolean;
  vehicles: Vehicle[];
  pagination: PaginationMeta | undefined;
  page: number;
  search: string;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onImportClick: () => void;
  onAddClick: () => void;
  onEdit: (row: Vehicle) => void;
  onStatus: (row: Vehicle) => void;
  onDelete: (id: string) => void;
};

export function VehiclesTableSection({
  canManageMasterData,
  isLoading,
  vehicles,
  pagination,
  page,
  search,
  onSearchChange,
  onPageChange,
  onImportClick,
  onAddClick,
  onEdit,
  onStatus,
  onDelete,
}: VehiclesTableSectionProps) {
  const columns = useMemo<DataTableColumn<Vehicle>[]>(
    () => [
      { id: "reg", header: "Registration", cell: (row) => row.registrationNumber },
      {
        id: "vehicle",
        header: "Make / Model",
        cell: (row) => [row.make, row.model].filter(Boolean).join(" ") || "—",
      },
      { id: "status", header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
      {
        id: "active",
        header: "Active",
        cell: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
      },
      {
        id: "actions",
        header: "",
        cell: (row) =>
          canManageMasterData ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="text-xs text-primary"
                onClick={() => onEdit(row)}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-xs text-primary"
                onClick={() => onStatus(row)}
              >
                Status
              </button>
              <button
                type="button"
                className="text-xs text-destructive"
                onClick={() => onDelete(row.id)}
              >
                Delete
              </button>
            </div>
          ) : null,
      },
    ],
    [canManageMasterData, onDelete, onEdit, onStatus],
  );

  return (
    <>
      <PageHeader
        title="Vehicles"
        description="Fleet inventory by hub — full asset profile."
        actions={
          canManageMasterData ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-2 text-sm"
                onClick={onImportClick}
              >
                Import
              </button>
              <button
                type="button"
                className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                onClick={onAddClick}
              >
                Add vehicle
              </button>
            </div>
          ) : null
        }
      />
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search vehicles…"
        />
      </div>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable columns={columns} rows={vehicles} rowKey={(row) => row.id} />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={onPageChange}
            itemLabel="vehicles"
          />
        </>
      )}
    </>
  );
}