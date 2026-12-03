import { useMemo } from "react";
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
import type { StaffMember } from "../api/staff.api";

type StaffTableSectionProps = {
  canManageMasterData: boolean;
  isLoading: boolean;
  staff: StaffMember[];
  pagination: PaginationMeta | undefined;
  page: number;
  search: string;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onImportClick: () => void;
  onAddClick: () => void;
  onEdit: (row: StaffMember) => void;
  onDelete: (id: string) => void;
};

export function StaffTableSection({
  canManageMasterData,
  isLoading,
  staff,
  pagination,
  page,
  search,
  onSearchChange,
  onPageChange,
  onImportClick,
  onAddClick,
  onEdit,
  onDelete,
}: StaffTableSectionProps) {
  const columns = useMemo<DataTableColumn<StaffMember>[]>(
    () => [
      { id: "name", header: "Name", cell: (row) => row.fullName },
      {
        id: "code",
        header: "Code",
        cell: (row) => row.employeeCode || "—",
      },
      {
        id: "phone",
        header: "Phone",
        cell: (row) => row.user?.phoneNumber ?? "—",
      },
      {
        id: "dept",
        header: "Department",
        cell: (row) => row.department || "—",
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
          canManageMasterData ? (
            <div
              className="flex gap-2"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs text-destructive hover:bg-destructive/10"
                onClick={() => onDelete(row.id)}
              >
                Delete
              </button>
            </div>
          ) : null,
      },
    ],
    [canManageMasterData, onDelete],
  );

  return (
    <>
      <PageHeader
        title="Staff"
        description="Operator accounts and HR profile — full staff record."
        actions={
          canManageMasterData ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={onImportClick}
              >
                Import
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={onAddClick}
              >
                Add staff
              </button>
            </div>
          ) : null
        }
      />
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search staff…"
        />
      </div>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={staff}
            rowKey={(row) => row.id}
            onRowClick={onEdit}
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={onPageChange}
            itemLabel="staff"
          />
        </>
      )}
    </>
  );
}
