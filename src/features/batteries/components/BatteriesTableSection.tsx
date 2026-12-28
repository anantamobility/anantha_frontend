import { useMemo } from "react";
import {
  DataTable,
  LoadingSkeleton,
  PageHeader,
  SearchBar,
  StatusBadge,
  type DataTableColumn,
} from "@/features/shared/components/common";
import type { Battery } from "../api/batteries.api";

type BatteriesTableSectionProps = {
  canManageMasterData: boolean;
  isLoading: boolean;
  batteries: Battery[];
  search: string;
  onSearchChange: (value: string) => void;
  onImportClick: () => void;
  onAddClick: () => void;
  onEdit: (row: Battery) => void;
  onInstall: (row: Battery) => void;
  onRemove: (row: Battery) => void;
  onHistory: (row: Battery) => void;
};

function installedLabel(row: Battery) {
  if (!row.activeMovement) return "Spare";
  return `${row.activeMovement.vehicle.registrationNumber} · slot ${row.activeMovement.slot}`;
}

export function BatteriesTableSection({
  canManageMasterData,
  isLoading,
  batteries,
  search,
  onSearchChange,
  onImportClick,
  onAddClick,
  onEdit,
  onInstall,
  onRemove,
  onHistory,
}: BatteriesTableSectionProps) {
  const columns = useMemo<DataTableColumn<Battery>[]>(
    () => [
      {
        id: "number",
        header: "Number",
        cell: (row) => row.batteryNumber,
      },
      {
        id: "brand",
        header: "Brand",
        cell: (row) => row.brand || "—",
      },
      {
        id: "model",
        header: "Model",
        cell: (row) => row.modelNumber || "—",
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => (
          <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
        ),
      },
      {
        id: "installed",
        header: "Installed on",
        cell: (row) => installedLabel(row),
      },
      {
        id: "actions",
        header: "",
        cell: (row) => (
          <div
            className="flex flex-wrap gap-2"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="btn-ghost px-1 py-0.5 text-xs"
              onClick={() => onHistory(row)}
            >
              History
            </button>
            {canManageMasterData && row.isActive && !row.activeMovement ? (
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() => onInstall(row)}
              >
                Install
              </button>
            ) : null}
            {canManageMasterData && row.activeMovement ? (
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() => onRemove(row)}
              >
                Remove
              </button>
            ) : null}
          </div>
        ),
      },
    ],
    [canManageMasterData, onHistory, onInstall, onRemove],
  );

  return (
    <>
      <PageHeader
        title="Batteries"
        description="Spare and installed battery assets. Install and remove write movement history."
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
              <button type="button" className="btn-primary" onClick={onAddClick}>
                Add battery
              </button>
            </div>
          ) : null
        }
      />
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search batteries…"
        />
      </div>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <DataTable
          columns={columns}
          rows={batteries}
          rowKey={(row) => row.id}
          onRowClick={canManageMasterData ? onEdit : onHistory}
        />
      )}
    </>
  );
}
