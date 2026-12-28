import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { DateRangeValue } from "@/features/shared/utils/dateRange";
import type { ReportTypeId } from "../constants";

export type ReportColumn = {
  key: string;
  header: string;
};

export type ReportPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
};

export type ReportResult = {
  name: string;
  columns: ReportColumn[];
  filters: Record<string, unknown>;
  rows: Record<string, unknown>[];
  pagination: ReportPagination;
};

export type ReportQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  format?: "json" | "csv";
  status?: string;
  payerType?: string;
  paymentMethod?: string;
  rentalType?: string;
  isActive?: string;
  belowMinimum?: string;
  serviceType?: string;
  responsibleParty?: string;
  hubId?: string;
  clientId?: string;
  riderId?: string;
  vehicleId?: string;
  rentalId?: string;
  spareId?: string;
};

/** Shared by the table and CSV export so both cover the same rows. */
export function buildReportParams(
  search: string,
  dateRange: DateRangeValue,
  filters: Record<string, string>,
): ReportQueryParams {
  return {
    search: search || undefined,
    startDate: dateRange.start || undefined,
    // Why: the backend filters with lte endDate, so include the whole IST day.
    endDate: dateRange.end ? `${dateRange.end}T23:59:59.999+05:30` : undefined,
    ...Object.fromEntries(
      Object.entries(filters).filter(([, value]) => Boolean(value)),
    ),
  };
}

function cleanParams(params: ReportQueryParams) {
  const next: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    next[key] = value;
  }
  return next;
}

export async function fetchReport(
  type: ReportTypeId,
  params: ReportQueryParams,
) {
  const response = await apiClient.get(`/reports/${type}`, {
    params: cleanParams(params),
  });
  return unwrapData<{ report: ReportResult }>(response.data).report;
}

export async function downloadReportCsv(
  type: ReportTypeId,
  params: ReportQueryParams,
) {
  const response = await apiClient.get(`/reports/${type}`, {
    params: cleanParams({ ...params, format: "csv" }),
    responseType: "blob",
  });

  const disposition = response.headers["content-disposition"] as
    | string
    | undefined;
  const matched = disposition?.match(/filename="?([^"]+)"?/i);
  const filename = matched?.[1] ?? `${type}-report.csv`;

  const blob = new Blob([response.data], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
