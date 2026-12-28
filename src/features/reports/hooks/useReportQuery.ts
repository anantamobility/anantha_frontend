import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import type { DateRangeValue } from "@/features/shared/utils/dateRange";
import { buildReportParams, fetchReport } from "../api/reports.api";
import type { ReportTypeId } from "../constants";

export const reportKeys = {
  all: ["reports"] as const,
  list: (
    type: ReportTypeId,
    page: number,
    limit: number,
    search: string,
    dateRange: DateRangeValue,
    filters: Record<string, string>,
  ) =>
    [
      ...reportKeys.all,
      "list",
      type,
      page,
      limit,
      search,
      dateRange.start,
      dateRange.end,
      filters,
    ] as const,
};

export function useReportQuery(
  type: ReportTypeId,
  page: number,
  limit: number,
  search: string,
  dateRange: DateRangeValue,
  filters: Record<string, string>,
) {
  const { accessToken } = useAuth();

  const params = { ...buildReportParams(search, dateRange, filters), page, limit };

  return useQuery({
    queryKey: reportKeys.list(type, page, limit, search, dateRange, filters),
    queryFn: () => fetchReport(type, params),
    enabled: !!accessToken,
  });
}
