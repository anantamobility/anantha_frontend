import { useEffect, useMemo, useState } from "react";
import type { Hub, Vehicle } from "@/features/shared/entities";
import { useVehiclesQuery } from "@/features/shared/entities";
import {
  EntityFormDialog,
  LoadingSkeleton,
  SearchBar,
  StatusBadge,
} from "@/features/shared/components/common";

type HubAssignVehiclesDialogProps = {
  hub: Hub | null;
  loading: boolean;
  onClose: () => void;
  onAssign: (vehicleIds: string[]) => Promise<void>;
};

function isFullyUnassigned(vehicle: Vehicle) {
  return !vehicle.assignedHubId && !vehicle.baseLocationId;
}

export function HubAssignVehiclesDialog({
  hub,
  loading,
  onClose,
  onAssign,
}: HubAssignVehiclesDialogProps) {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const vehiclesQuery = useVehiclesQuery(
    { unassigned: true, search: search || undefined },
    !!hub,
  );

  useEffect(() => {
    if (!hub) {
      setSearch("");
      setSelectedIds([]);
      return;
    }
    void vehiclesQuery.refetch();
  }, [hub, vehiclesQuery.refetch]);

  const vehicles = useMemo(
    () => (vehiclesQuery.data?.vehicles ?? []).filter(isFullyUnassigned),
    [vehiclesQuery.data?.vehicles],
  );
  const totalUnassigned = vehiclesQuery.data?.pagination.total ?? vehicles.length;
  const truncated = totalUnassigned > vehicles.length;

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = vehicles.map((vehicle) => vehicle.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds((prev) =>
      allSelected
        ? prev.filter((id) => !visibleIds.includes(id))
        : [...new Set([...prev, ...visibleIds])],
    );
  };

  return (
    <EntityFormDialog
      open={!!hub}
      title={hub ? `Assign vehicles — ${hub.name}` : "Assign vehicles"}
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!hub || selectedIds.length === 0) return;
          await onAssign(selectedIds);
        }}
      >
        <p className="text-sm text-muted-foreground">
          Only fully unassigned vehicles can be assigned. Assignment sets both
          the home hub and current location.
        </p>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search unassigned vehicles…"
        />
        {vehiclesQuery.isLoading ? (
          <LoadingSkeleton />
        ) : vehicles.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No unassigned vehicles match this search.
          </p>
        ) : (
          <div className="max-h-80 overflow-y-auto rounded-md border border-border">
            <label className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={
                  vehicles.length > 0 &&
                  vehicles.every((vehicle) => selectedIds.includes(vehicle.id))
                }
                onChange={toggleAllVisible}
              />
              Select visible ({vehicles.length})
            </label>
            <ul className="divide-y divide-border">
              {vehicles.map((vehicle) => (
                <li key={vehicle.id}>
                  <label className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(vehicle.id)}
                        onChange={() => toggle(vehicle.id)}
                      />
                      <span>
                        {vehicle.registrationNumber}
                        {vehicle.model ? ` · ${vehicle.model}` : ""}
                      </span>
                    </span>
                    <StatusBadge status={vehicle.status} />
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}
        {truncated ? (
          <p className="text-helper">
            Showing {vehicles.length} of {totalUnassigned} unassigned vehicles.
            Narrow the search to reach the rest.
          </p>
        ) : null}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary disabled:opacity-60"
            disabled={loading || selectedIds.length === 0}
          >
            {loading ? "Assigning…" : `Assign ${selectedIds.length || ""}`.trim()}
          </button>
        </div>
      </form>
    </EntityFormDialog>
  );
}
