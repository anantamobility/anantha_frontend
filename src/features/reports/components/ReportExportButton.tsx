import { useState } from "react";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import type { DateRangeValue } from "@/features/shared/utils/dateRange";
import { downloadReportCsv } from "../api/reports.api";
import type { ReportFilterKey, ReportTypeId } from "../constants";

type ReportExportButtonProps = {
  type: ReportTypeId;
  search: string;
  dateRange: DateRangeValue;
  filters: Record<ReportFilterKey, string>;
};

export function ReportExportButton({
  type,
  search,
  dateRange,
  filters,
}: ReportExportButtonProps) {
  const [loading, setLoading] = useState(false);

  const onExport = async () => {
    setLoading(true);
    try {
      await downloadReportCsv(type, {
        search: search || undefined,
        startDate: dateRange.start || undefined,
        endDate: dateRange.end || undefined,
        ...Object.fromEntries(
          Object.entries(filters).filter(([, value]) => Boolean(value)),
        ),
      });
      notifySuccess("CSV export started");
    } catch (error) {
      notifyError(getErrorMessage(error, "Failed to export CSV"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onExport}
      disabled={loading}
      className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
    >
      {loading ? "Exporting…" : "Export CSV"}
    </button>
  );
}
