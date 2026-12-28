import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import { sanitizeImportRows } from "@/features/shared/utils/importRows";
import type {
  BatteryImportCommitResponse,
  BatteryImportRow,
  BatteryImportValidateResponse,
} from "./batteryImport.types";

export type BatteryActiveMovement = {
  id: string;
  slot: number;
  startDate: string;
  vehicle: {
    id: string;
    registrationNumber: string;
  };
};

export type Battery = {
  id: string;
  batteryNumber: string;
  modelNumber?: string | null;
  brand?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  activeMovement: BatteryActiveMovement | null;
};

export type BatteryCreatePayload = {
  batteryNumber: string;
  modelNumber?: string | null;
  brand?: string | null;
  isActive?: boolean;
};

export type BatteryUpdatePayload = {
  modelNumber?: string | null;
  brand?: string | null;
  isActive?: boolean;
};

export type BatteryInstallPayload = {
  batteryId: string;
  vehicleId: string;
  slot: 1 | 2;
  notes?: string;
};

export type BatteryRemovePayload = {
  notes?: string;
};

export type BatteryMovement = {
  id: string;
  batteryId: string;
  vehicleId: string;
  slot: number;
  status: string;
  startDate: string;
  endDate?: string | null;
  installedById?: string | null;
  removedById?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
  battery: {
    id: string;
    batteryNumber: string;
    modelNumber?: string | null;
    brand?: string | null;
  };
  vehicle: {
    id: string;
    registrationNumber: string;
  };
};

export async function listBatteries() {
  const response = await apiClient.get("/batteries");
  return unwrapData<{ batteries: Battery[] }>(response.data).batteries;
}

export async function createBattery(payload: BatteryCreatePayload) {
  const response = await apiClient.post("/batteries", payload);
  return unwrapData<{ battery: Battery }>(response.data).battery;
}

export async function validateBatteryImport(rows: BatteryImportRow[]) {
  const response = await apiClient.post("/batteries/import/validate", {
    rows: sanitizeImportRows(rows),
  });
  return unwrapData<BatteryImportValidateResponse>(response.data);
}

export async function importBatteries(rows: BatteryImportRow[]) {
  const response = await apiClient.post("/batteries/import", {
    rows: sanitizeImportRows(rows),
  });
  return unwrapData<BatteryImportCommitResponse>(response.data);
}

export async function updateBattery(id: string, payload: BatteryUpdatePayload) {
  const response = await apiClient.patch(`/batteries/${id}`, payload);
  return unwrapData<{ battery: Battery }>(response.data).battery;
}

export async function listBatteryMovements(id: string) {
  const response = await apiClient.get(`/batteries/${id}/movements`);
  return unwrapData<{ movements: BatteryMovement[] }>(response.data).movements;
}

export async function installBattery(payload: BatteryInstallPayload) {
  const response = await apiClient.post("/battery-movements/install", payload);
  return unwrapData<{ movement: BatteryMovement }>(response.data).movement;
}

export async function removeBatteryMovement(
  id: string,
  payload: BatteryRemovePayload = {},
) {
  const response = await apiClient.post(
    `/battery-movements/${id}/remove`,
    payload,
  );
  return unwrapData<{ movement: BatteryMovement }>(response.data).movement;
}
