import { useEffect, useState } from "react";
import type { Vehicle } from "@/features/shared/entities";
import { useHubsQuery } from "@/features/shared/entities";
import { ConfirmDialog } from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import { isValidVehicleRegistration } from "@/features/shared/utils/formValues";
import { getVehicle, type VehicleStatusPayload } from "./api/vehicles.api";
import { VehicleFormDialog } from "./components/VehicleFormDialog";
import { VehicleImportDialog } from "./components/VehicleImportDialog";
import { VehicleStatusDialog } from "./components/VehicleStatusDialog";
import { VehiclesTableSection } from "./components/VehiclesTableSection";
import { INITIAL_VEHICLE_STATUS_FORM } from "./constants";
import {
  EMPTY_VEHICLE_FORM,
  vehicleFormToPayload,
  vehicleToForm,
  type VehicleFormState,
} from "./vehicleForm";
import { useVehiclesListQuery } from "./hooks/useVehiclesQuery";
import { useVehicleMutations } from "./hooks/useVehicleMutations";

export default function VehiclesPage() {
  const { canManageMasterData } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleFormState>(EMPTY_VEHICLE_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<Vehicle | null>(null);
  const [statusForm, setStatusForm] = useState(INITIAL_VEHICLE_STATUS_FORM);

  const listQuery = useVehiclesListQuery(page, 20, search);
  const hubsQuery = useHubsQuery();
  const { createMutation, updateMutation, deleteMutation, statusMutation } =
    useVehicleMutations();
  const vehicles = listQuery.data?.vehicles ?? [];
  const pagination = listQuery.data?.pagination;
  const hubs = hubsQuery.data?.hubs ?? [];

  // Why: form can open without remounting the page; refresh hubs so DB/UI creates appear (TanStack refetch).
  useEffect(() => {
    if (!formOpen) return;
    void hubsQuery.refetch();
  }, [formOpen, hubsQuery.refetch]);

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
        pagination={pagination}
        page={page}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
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
            status: row.status as VehicleStatusPayload["status"],
            reason: "",
          });
        }}
        onDelete={setDeleteId}
      />

      <VehicleFormDialog
        open={formOpen}
        editing={!!editing}
        form={form}
        hubs={hubs}
        loading={createMutation.isPending || updateMutation.isPending}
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
        description="Soft-deletes the vehicle if allowed."
        destructive
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
      />

      <VehicleImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}