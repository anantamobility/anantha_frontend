import { useMemo } from "react";
import type { Hub, Vehicle } from "@/features/shared/entities";
import {
  DataTable,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  SearchBar,
  StatusBadge,
  inputClass,
  type DataTableColumn,
} from "@/features/shared/components/common";
import type { PaginationMeta } from "@/features/shared/api/types";
import { VEHICLE_STATUSES } from "../constants";

type VehiclesTableSectionProps = {
  canManageMasterData: boolean;
  isLoading: boolean;
  vehicles: Vehicle[];
  hubs: Hub[];
  pagination: PaginationMeta | undefined;
  page: number;
  search: string;
  status: string;
  assignedHubId: string;
  unassignedOnly: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onAssignedHubChange: (value: string) => void;
  onUnassignedOnlyChange: (value: boolean) => void;
  onPageChange: (page: number) => void;
  onImportClick: () => void;
  onAddClick: () => void;
  onEdit: (row: Vehicle) => void;
  onStatus: (row: Vehicle) => void;
  onDelete: (id: string) => void;
};

function hubLabel(hub: Vehicle["assignedHub"]) {
  if (!hub) return "Unassigned";
  return `${hub.name} (${hub.hubCode})`;
}

export function VehiclesTableSection({
  canManageMasterData,
  isLoading,
  vehicles,
  hubs,
  pagination,
  page,
  search,
  status,
  assignedHubId,
  unassignedOnly,
  onSearchChange,
  onStatusChange,
  onAssignedHubChange,
  onUnassignedOnlyChange,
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
      {
        id: "assignedHub",
        header: "Assigned hub",
        cell: (row) => hubLabel(row.assignedHub),
      },
      {
        id: "baseLocation",
        header: "Base location",
        cell: (row) => hubLabel(row.baseLocation),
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
            <div
              className="flex flex-wrap gap-2"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() => onStatus(row)}
              >
                Status
              </button>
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
    [canManageMasterData, onDelete, onStatus],
  );

  return (
    <>
      <PageHeader
        title="Vehicles"
        description="Fleet inventory. Imported vehicles are assigned from the Hub name. Manually created vehicles start unassigned until a hub assignment."
        actions={
          canManageMasterData ? (
            <div className="flex flex-wrap items-center gap-2">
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
                Add vehicle
              </button>
            </div>
          ) : null
        }
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <SearchBar
            value={search}
            onChange={onSearchChange}
            placeholder="Search vehicles…"
          />
        </div>
        <label className="block min-w-[140px] text-xs">
          <span className="mb-1 block font-medium text-muted-foreground">Status</span>
          <select
            className={inputClass}
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="">All</option>
            {VEHICLE_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-[180px] text-xs">
          <span className="mb-1 block font-medium text-muted-foreground">Assigned hub</span>
          <select
            className={inputClass}
            value={assignedHubId}
            disabled={unassignedOnly}
            onChange={(e) => onAssignedHubChange(e.target.value)}
          >
            <option value="">All hubs</option>
            {hubs.map((hub) => (
              <option key={hub.id} value={hub.id}>
                {hub.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={unassignedOnly}
            onChange={(e) => onUnassignedOnlyChange(e.target.checked)}
          />
          Unassigned only
        </label>
      </div>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={vehicles}
            rowKey={(row) => row.id}
            onRowClick={onEdit}
          />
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
