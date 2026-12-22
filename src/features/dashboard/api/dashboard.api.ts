import { apiClient, unwrapData } from "@/features/shared/api/apiClient";

export type DashboardVehiclesSummary = {
  active: number;
  idle: number;
  service: number;
  damaged: number;
  total: number;
};

export type DashboardRidersSummary = {
  active: number;
  idle: number;
  total: number;
};

export type DashboardCollectionsSummary = {
  total: string;
  received: string;
  pendingRiders: string;
  overdueRiders: string;
};

export type DashboardSnapshot = {
  vehicles: DashboardVehiclesSummary;
  riders: DashboardRidersSummary;
  collections: DashboardCollectionsSummary;
};

export type RentalStatusSummary = {
  b2b: {
    total: number;
    amlManaged: number;
    clientManaged: number;
  };
  b2c: {
    total: number;
    amlRider: number;
    individualRider: number;
  };
};

export async function fetchDashboard() {
  const response = await apiClient.get("/dashboard");
  return unwrapData<DashboardSnapshot>(response.data);
}

export async function fetchRentalStatus() {
  const response = await apiClient.get("/dashboard/rentals");
  return unwrapData<RentalStatusSummary>(response.data);
}
