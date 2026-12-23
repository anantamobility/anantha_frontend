import {
  DataTable,
  EntityFormDialog,
  LoadingSkeleton,
  StatusBadge,
  type DataTableColumn,
} from "@/features/shared/components/common";
import type { Battery, BatteryMovement } from "../api/batteries.api";
import { useBatteryMovementsQuery } from "../hooks/useBatteriesQuery";

type BatteryHistoryDialogProps = {
  battery: Battery | null;
  onClose: () => void;
};

function formatWhen(value: string | null | undefined) {
  return value ? value.slice(0, 19).replace("T", " ") : "—";
}

export function BatteryHistoryDialog({
  battery,
  onClose,
}: BatteryHistoryDialogProps) {
  const historyQuery = useBatteryMovementsQuery(battery?.id ?? "", !!battery);
  const columns: DataTableColumn<BatteryMovement>[] = [
    {
      id: "vehicle",
      header: "Vehicle",
      cell: (row) => row.vehicle.registrationNumber,
    },
    { id: "slot", header: "Slot", cell: (row) => row.slot },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "start",
      header: "Installed",
      cell: (row) => formatWhen(row.startDate),
    },
    {
      id: "end",
      header: "Removed",
      cell: (row) => formatWhen(row.endDate),
    },
    {
      id: "reason",
      header: "Reason",
      cell: (row) => row.reason || "—",
    },
  ];

  return (
    <EntityFormDialog
      open={!!battery}
      title={battery ? `${battery.batteryNumber} history` : "Battery history"}
      onClose={onClose}
    >
      {historyQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <DataTable
          columns={columns}
          rows={historyQuery.data ?? []}
          rowKey={(row) => row.id}
        />
      )}
    </EntityFormDialog>
  );
}
