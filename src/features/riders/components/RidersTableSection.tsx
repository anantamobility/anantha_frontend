import { useMemo } from "react";
import type { Rider } from "@/features/shared/entities";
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

type RidersTableSectionProps = {
  canManageMasterData: boolean;
  isLoading: boolean;
  riders: Rider[];
  pagination: PaginationMeta | undefined;
  page: number;
  search: string;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onImportClick: () => void;
  onAddClick: () => void;
  onEdit: (row: Rider) => void;
  onStatus: (row: Rider) => void;
  onDocs: (row: Rider) => void;
  onDelete: (id: string) => void;
};

export function RidersTableSection({
  canManageMasterData,
  isLoading,
  riders,
  pagination,
  page,
  search,
  onSearchChange,
  onPageChange,
  onImportClick,
  onAddClick,
  onEdit,
  onStatus,
  onDocs,
  onDelete,
}: RidersTableSectionProps) {
  const columns = useMemo<DataTableColumn<Rider>[]>(
    () => [
      { id: "name", header: "Name", cell: (row) => row.fullName },
      {
        id: "phone",
        header: "Phone",
        cell: (row) => row.user?.phoneNumber ?? "—",
      },
      { id: "type", header: "Type", cell: (row) => row.rentalType },
      { id: "status", header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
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
                className="text-xs text-primary"
                onClick={() => onDocs(row)}
              >
                Docs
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
    [canManageMasterData, onDelete, onDocs, onEdit, onStatus],
  );

  return (
    <>
      <PageHeader
        title="Riders"
        description="Driver / rider master data — full profile."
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
                Add rider
              </button>
            </div>
          ) : null
        }
      />
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search riders…"
        />
      </div>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable columns={columns} rows={riders} rowKey={(r) => r.id} />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={onPageChange}
            itemLabel="riders"
          />
        </>
      )}
    </>
  );
}