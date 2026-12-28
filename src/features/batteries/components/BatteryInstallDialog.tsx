import { useEffect, useMemo, useState } from "react";
import {
  useVehicleDetailQuery,
  useVehiclesQuery,
} from "@/features/shared/entities";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import {
  formatBatteryType,
  isBatteryType,
} from "@/features/shared/utils/batteryType";
import type { Battery } from "../api/batteries.api";

type BatterySlot = 1 | 2;

type BatteryInstallDialogProps = {
  battery: Battery | null;
  loading: boolean;
  onClose: () => void;
  onInstall: (payload: {
    vehicleId: string;
    slot: BatterySlot;
    notes?: string;
  }) => Promise<void>;
};

function allowedSlots(
  batteryType: string | null | undefined,
): BatterySlot[] {
  if (!batteryType || !isBatteryType(batteryType)) return [];
  switch (batteryType) {
    case "SINGLE_BATTERY":
      return [1];
    case "DOUBLE_BATTERY":
      return [1, 2];
    default: {
      const exhaustive: never = batteryType;
      return exhaustive;
    }
  }
}

export function BatteryInstallDialog({
  battery,
  loading,
  onClose,
  onInstall,
}: BatteryInstallDialogProps) {
  const [search, setSearch] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [slot, setSlot] = useState<"" | BatterySlot>("");
  const [notes, setNotes] = useState("");
  const vehiclesQuery = useVehiclesQuery(
    { search: search || undefined },
    !!battery,
  );
  const vehicleDetailQuery = useVehicleDetailQuery(vehicleId, !!vehicleId);
  const vehicles = (vehiclesQuery.data?.vehicles ?? []).filter(
    (vehicle) => vehicle.isActive && vehicle.status !== "DEPLOYED",
  );
  const detail = vehicleDetailQuery.data;
  const occupiedSlots = useMemo(
    () => new Set((detail?.activeBatteries ?? []).map((row) => row.slot)),
    [detail],
  );
  const slots = allowedSlots(detail?.batteryType);
  const freeSlots = slots.filter((value) => !occupiedSlots.has(value));

  useEffect(() => {
    if (!battery) {
      setSearch("");
      setVehicleId("");
      setSlot("");
      setNotes("");
    }
  }, [battery]);

  useEffect(() => {
    setSlot("");
  }, [vehicleId]);

  return (
    <EntityFormDialog
      open={!!battery}
      title={
        battery
          ? `Install ${battery.batteryNumber}`
          : "Install battery"
      }
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!vehicleId || slot === "") return;
          await onInstall({
            vehicleId,
            slot,
            notes: notes.trim() || undefined,
          });
        }}
      >
        <FormSection title="Vehicle">
          <Field label="Search vehicles">
            <input
              className={inputClass}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Registration, make, model…"
            />
          </Field>
          <Field label="Vehicle *">
            <select
              className={inputClass}
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              required
              disabled={vehiclesQuery.isLoading}
            >
              <option value="">
                {vehiclesQuery.isLoading
                  ? "Loading vehicles…"
                  : vehicles.length
                    ? "Select vehicle"
                    : "No available vehicles"}
              </option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.registrationNumber}
                </option>
              ))}
            </select>
          </Field>
          <p className="text-helper">
            Deployed vehicles are hidden. Deploy them in before installing a
            battery.
          </p>
          {vehicleId ? (
            vehicleDetailQuery.isLoading ? (
              <p className="text-helper">Loading vehicle slots…</p>
            ) : vehicleDetailQuery.isError ? (
              <p className="text-helper">Could not load vehicle detail.</p>
            ) : (
              <p className="text-helper">
                {formatBatteryType(detail?.batteryType)} · occupied slots:{" "}
                {occupiedSlots.size
                  ? [...occupiedSlots].sort((a, b) => a - b).join(", ")
                  : "none"}
              </p>
            )
          ) : (
            <p className="text-helper">
              Select a vehicle to load battery type and occupied slots.
            </p>
          )}
          <Field label="Slot *">
            <select
              className={inputClass}
              value={slot}
              onChange={(e) =>
                setSlot(
                  e.target.value === "1" || e.target.value === "2"
                    ? (Number(e.target.value) as BatterySlot)
                    : "",
                )
              }
              required
              disabled={!detail || freeSlots.length === 0}
            >
              <option value="">
                {!vehicleId
                  ? "Select a vehicle first"
                  : !detail
                    ? "Loading slots…"
                    : freeSlots.length
                      ? "Select slot"
                      : "No free slots"}
              </option>
              {freeSlots.map((value) => (
                <option key={value} value={value}>
                  Slot {value}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Notes">
            <input
              className={inputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
            />
          </Field>
          <p className="text-helper">Install time is set by the server.</p>
        </FormSection>
        <div className="flex justify-end gap-2 pt-2">
          <FormActions
            onCancel={onClose}
            loading={loading}
            submitLabel="Install"
          />
        </div>
      </form>
    </EntityFormDialog>
  );
}
