import { useMemo, useState } from "react";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { notifyError } from "@/features/shared/utils/notify";
import type { Battery } from "./api/batteries.api";
import {
  EMPTY_BATTERY_FORM,
  batteryFormToCreatePayload,
  batteryFormToUpdatePayload,
  batteryToForm,
  type BatteryFormState,
} from "./batteryForm";
import { BatteriesTableSection } from "./components/BatteriesTableSection";
import { BatteryFormDialog } from "./components/BatteryFormDialog";
import { BatteryHistoryDialog } from "./components/BatteryHistoryDialog";
import { BatteryImportDialog } from "./components/BatteryImportDialog";
import { BatteryInstallDialog } from "./components/BatteryInstallDialog";
import { BatteryRemoveDialog } from "./components/BatteryRemoveDialog";
import { useBatteriesListQuery } from "./hooks/useBatteriesQuery";
import { useBatteryMutations } from "./hooks/useBatteryMutations";

export default function BatteriesPage() {
  const { canManageMasterData } = useRbac();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<Battery | null>(null);
  const [form, setForm] = useState<BatteryFormState>(EMPTY_BATTERY_FORM);
  const [installTarget, setInstallTarget] = useState<Battery | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Battery | null>(null);
  const [historyTarget, setHistoryTarget] = useState<Battery | null>(null);

  const listQuery = useBatteriesListQuery();
  const {
    createMutation,
    updateMutation,
    installMutation,
    removeMutation,
  } = useBatteryMutations();

  const batteries = useMemo(() => {
    const rows = listQuery.data ?? [];
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) => {
      const haystack = [
        row.batteryNumber,
        row.brand,
        row.modelNumber,
        row.activeMovement?.vehicle.registrationNumber,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [listQuery.data, search]);

  const setField = <K extends keyof BatteryFormState>(
    key: K,
    value: BatteryFormState[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing && !form.batteryNumber.trim()) {
      notifyError("Battery number is required");
      return;
    }
    if (editing) {
      await updateMutation.mutateAsync({
        id: editing.id,
        payload: batteryFormToUpdatePayload(form),
      });
    } else {
      await createMutation.mutateAsync(batteryFormToCreatePayload(form));
    }
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_BATTERY_FORM);
  };

  return (
    <div>
      <BatteriesTableSection
        canManageMasterData={canManageMasterData}
        isLoading={listQuery.isLoading}
        batteries={batteries}
        search={search}
        onSearchChange={setSearch}
        onImportClick={() => setImportOpen(true)}
        onAddClick={() => {
          setEditing(null);
          setForm(EMPTY_BATTERY_FORM);
          setFormOpen(true);
        }}
        onEdit={(row) => {
          setEditing(row);
          setForm(batteryToForm(row));
          setFormOpen(true);
        }}
        onInstall={setInstallTarget}
        onRemove={setRemoveTarget}
        onHistory={setHistoryTarget}
      />

      <BatteryFormDialog
        open={formOpen}
        editing={!!editing}
        form={form}
        loading={createMutation.isPending || updateMutation.isPending}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
        setField={setField}
      />

      <BatteryInstallDialog
        battery={installTarget}
        loading={installMutation.isPending}
        onClose={() => setInstallTarget(null)}
        onInstall={async (payload) => {
          if (!installTarget) return;
          await installMutation.mutateAsync({
            batteryId: installTarget.id,
            vehicleId: payload.vehicleId,
            slot: payload.slot,
            notes: payload.notes,
          });
          setInstallTarget(null);
        }}
      />

      <BatteryRemoveDialog
        target={
          removeTarget?.activeMovement
            ? {
                movementId: removeTarget.activeMovement.id,
                batteryNumber: removeTarget.batteryNumber,
                vehicleLabel:
                  removeTarget.activeMovement.vehicle.registrationNumber,
                slot: removeTarget.activeMovement.slot,
              }
            : null
        }
        loading={removeMutation.isPending}
        onClose={() => setRemoveTarget(null)}
        onRemove={async (notes) => {
          if (!removeTarget?.activeMovement) return;
          await removeMutation.mutateAsync({
            id: removeTarget.activeMovement.id,
            payload: notes ? { notes } : {},
          });
          setRemoveTarget(null);
        }}
      />

      <BatteryHistoryDialog
        battery={historyTarget}
        onClose={() => setHistoryTarget(null)}
      />

      <BatteryImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </div>
  );
}
