import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Vehicle, VehicleActiveBattery } from "@/features/shared/entities";
import { useHubsQuery, vehicleEntityKeys } from "@/features/shared/entities";
import {
  ConfirmDialog,
  EntityFormDialog,
  Field,
  FormActions,
  inputClass,
} from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import { isValidVehicleRegistration } from "@/features/shared/utils/formValues";
import { isBatteryType } from "@/features/shared/utils/batteryType";
import { useBatteryMutations } from "@/features/batteries";
import { getVehicle, type VehicleStatusPayload } from "./api/vehicles.api";
import { VehicleFormDialog } from "./components/VehicleFormDialog";
import { VehicleImportDialog } from "./components/VehicleImportDialog";
import { VehicleStatusDialog } from "./components/VehicleStatusDialog";
import { VehiclesTableSection } from "./components/VehiclesTableSection";
import { INITIAL_VEHICLE_STATUS_FORM, VEHICLE_STATUSES } from "./constants";
import {
  EMPTY_VEHICLE_FORM,
  vehicleFormToPayload,
  vehicleToForm,
  type VehicleFormState,
} from "./vehicleForm";
import { useVehiclesListQuery, vehicleKeys } from "./hooks/useVehiclesQuery";
import { useVehicleMutations } from "./hooks/useVehicleMutations";

function asVehicleStatus(status: string): VehicleStatusPayload["status"] {
  return VEHICLE_STATUSES.includes(status as VehicleStatusPayload["status"])
    ? (status as VehicleStatusPayload["status"])
    : "IDLE";
}

export default function VehiclesPage() {
  const { canManageMasterData } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [assignedHubId, setAssignedHubId] = useState("");
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleFormState>(EMPTY_VEHICLE_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<Vehicle | null>(null);
  const [statusForm, setStatusForm] = useState(INITIAL_VEHICLE_STATUS_FORM);
  const [removeBatteryTarget, setRemoveBatteryTarget] =
    useState<VehicleActiveBattery | null>(null);
  const [removeBatteryNotes, setRemoveBatteryNotes] = useState("");

  const queryClient = useQueryClient();
  const listQuery = useVehiclesListQuery(page, 20, search, {
    status,
    assignedHubId,
    unassigned: unassignedOnly,
  });
  const hubsQuery = useHubsQuery();
  const { createMutation, updateMutation, deleteMutation, statusMutation } =
    useVehicleMutations();
  const { removeMutation } = useBatteryMutations();
  const vehicles = listQuery.data?.vehicles ?? [];
  const pagination = listQuery.data?.pagination;
  const hubs = hubsQuery.data?.hubs ?? [];

  const setField = <K extends keyof VehicleFormState>(
    key: K,
    value: VehicleFormState[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidVehicleRegistration(form.registrationNumber)) {
      notifyError(
        "Registration must be a valid Indian plate (e.g. KA01AB1234)",
      );
      return;
    }
    if (!isBatteryType(form.batteryType)) {
      notifyError("Battery type must be SINGLE_BATTERY or DOUBLE_BATTERY");
      return;
    }
    const payload = vehicleFormToPayload(form);
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_VEHICLE_FORM);
  };

  return (
    <div>
      <VehiclesTableSection
        canManageMasterData={canManageMasterData}
        isLoading={listQuery.isLoading}
        vehicles={vehicles}
        hubs={hubs}
        pagination={pagination}
        page={page}
        search={search}
        status={status}
        assignedHubId={assignedHubId}
        unassignedOnly={unassignedOnly}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onAssignedHubChange={(value) => {
          setAssignedHubId(value);
          setPage(1);
        }}
        onUnassignedOnlyChange={(value) => {
          setUnassignedOnly(value);
          if (value) setAssignedHubId("");
          setPage(1);
        }}
        onPageChange={setPage}
        onImportClick={() => setImportOpen(true)}
        onAddClick={() => {
          setEditing(null);
          setForm(EMPTY_VEHICLE_FORM);
          setFormOpen(true);
        }}
        onEdit={async (row) => {
          try {
            const detail = await getVehicle(row.id);
            setEditing(detail);
            setForm(vehicleToForm(detail));
            setFormOpen(true);
          } catch (error) {
            notifyError(getErrorMessage(error, "Failed to load vehicle"));
          }
        }}
        onStatus={(row) => {
          setStatusTarget(row);
          setStatusForm({
            status: asVehicleStatus(row.status),
            reason: "",
          });
        }}
        onDelete={setDeleteId}
      />

      <VehicleFormDialog
        open={formOpen}
        editing={!!editing}
        form={form}
        vehicle={editing}
        loading={createMutation.isPending || updateMutation.isPending}
        canManageBatteries={canManageMasterData}
        removingBattery={removeMutation.isPending}
        onRemoveBattery={(row) => {
          setRemoveBatteryNotes("");
          setRemoveBatteryTarget(row);
        }}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
        setField={setField}
      />

      <VehicleStatusDialog
        target={statusTarget}
        statusForm={statusForm}
        onStatusFormChange={setStatusForm}
        loading={statusMutation.isPending}
        onClose={() => setStatusTarget(null)}
        onSubmit={async (event) => {
          event.preventDefault();
          if (!statusTarget) return;
          await statusMutation.mutateAsync({
            id: statusTarget.id,
            payload: {
              status: statusForm.status,
              reason: statusForm.reason.trim() || undefined,
            },
          });
          setStatusTarget(null);
        }}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete vehicle?"
        description="Soft-deletes the vehicle if allowed. Remove installed batteries first."
        destructive
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
      />

      <EntityFormDialog
        open={!!removeBatteryTarget}
        title="Remove battery?"
        onClose={() => {
          setRemoveBatteryTarget(null);
          setRemoveBatteryNotes("");
        }}
      >
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!removeBatteryTarget || !editing) return;
            const notes = removeBatteryNotes.trim();
            await removeMutation.mutateAsync({
              id: removeBatteryTarget.id,
              payload: notes ? { reason: notes } : {},
            });
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: vehicleKeys.all }),
              queryClient.invalidateQueries({ queryKey: vehicleEntityKeys.all }),
            ]);
            try {
              const detail = await getVehicle(editing.id);
              setEditing(detail);
            } catch (error) {
              notifyError(getErrorMessage(error, "Failed to refresh vehicle"));
            }
            setRemoveBatteryTarget(null);
            setRemoveBatteryNotes("");
          }}
        >
          {removeBatteryTarget ? (
            <p className="text-sm text-muted-foreground">
              Remove {removeBatteryTarget.battery.batteryNumber} from slot{" "}
              {removeBatteryTarget.slot}.
            </p>
          ) : null}
          <Field label="Notes">
            <input
              className={inputClass}
              value={removeBatteryNotes}
              onChange={(e) => setRemoveBatteryNotes(e.target.value)}
              maxLength={500}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <FormActions
              onCancel={() => {
                setRemoveBatteryTarget(null);
                setRemoveBatteryNotes("");
              }}
              loading={removeMutation.isPending}
              submitLabel="Remove"
            />
          </div>
        </form>
      </EntityFormDialog>

      <VehicleImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
