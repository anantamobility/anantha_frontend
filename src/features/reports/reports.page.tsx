import { useMemo, useState } from "react";
import {
  DataTable,
  DateRangeFilterBar,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  SearchBar,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { formatMoney } from "@/features/shared/utils/money";
import {
  getDateRangeForPreset,
  type DateRangePreset,
  type DateRangeValue,
} from "@/features/shared/utils/dateRange";
import { ReportExportButton } from "./components/ReportExportButton";
import { ReportFiltersBar } from "./components/ReportFiltersBar";
import { ReportTypeTabs } from "./components/ReportTypeTabs";
import {
  EMPTY_REPORT_FILTERS,
  isDateColumnKey,
  isMoneyColumnKey,
  type ReportFilterKey,
  type ReportTypeId,
} from "./constants";
import { useReportQuery } from "./hooks/useReportQuery";

const ADDRESS_PARTS = ["line1", "line2", "city", "state", "postalCode", "country"];

function formatAddress(value: Record<string, unknown>) {
  const parts = ADDRESS_PARTS.map((part) => value[part]).filter(
    (part): part is string => typeof part === "string" && part.trim() !== "",
  );
  return parts.join(", ") || "—";
}

function formatCell(key: string, value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "address" && typeof value === "object") {
    return formatAddress(value as Record<string, unknown>);
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (isMoneyColumnKey(key) && (typeof value === "string" || typeof value === "number")) {
    return formatMoney(value);
  }
  if (isDateColumnKey(key) && typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }
  return String(value);
}

export default function ReportsPage() {
  const [type, setType] = useState<ReportTypeId>("collections");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [preset, setPreset] = useState<DateRangePreset>("month");
  const [dateRange, setDateRange] = useState<DateRangeValue>(() =>
    getDateRangeForPreset("month"),
  );
  const [filters, setFilters] = useState<Record<ReportFilterKey, string>>(
    () => ({ ...EMPTY_REPORT_FILTERS }),
  );

  const reportQuery = useReportQuery(
    type,
    page,
    20,
    search,
    dateRange,
    filters,
  );

  const report = reportQuery.data;
  const rows = report?.rows ?? [];
  const pagination = report?.pagination;
  // Why: report rows have no reliable unique id across report types.
  const rowKeys = useMemo(
    () => new Map((report?.rows ?? []).map((row, index) => [row, String(index)])),
    [report?.rows],
  );

  const columns = useMemo<DataTableColumn<Record<string, unknown>>[]>(() => {
    const defs = report?.columns ?? [];
    return defs.map((column) => ({
      id: column.key,
      header: column.header,
      cell: (row) => (
        <span className="whitespace-nowrap text-xs">
          {formatCell(column.key, row[column.key])}
        </span>
      ),
    }));
  }, [report?.columns]);

  const onTypeChange = (next: ReportTypeId) => {
    setType(next);
    setPage(1);
    setFilters({ ...EMPTY_REPORT_FILTERS });
  };

  const onFilterChange = (key: ReportFilterKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Operational and financial tabular reports with CSV export."
        actions={
          <ReportExportButton
            type={type}
            search={search}
            dateRange={dateRange}
            filters={filters}
          />
        }
      />

      <div className="mb-4 space-y-4">
        <ReportTypeTabs value={type} onChange={onTypeChange} />
        <DateRangeFilterBar
          preset={preset}
          dateRange={dateRange}
          onPresetChange={setPreset}
          onDateRangeChange={(range) => {
            setDateRange(range);
            setPage(1);
          }}
        />
        <div className="min-w-[220px] max-w-md">
          <SearchBar
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search report rows…"
          />
        </div>
        <ReportFiltersBar
          type={type}
          filters={filters}
          onChange={onFilterChange}
        />
      </div>

      {reportQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => rowKeys.get(row) ?? JSON.stringify(row)}
            emptyTitle="No rows for this report"
            emptyDescription="Try widening the date range or clearing filters."
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={setPage}
            itemLabel="rows"
          />
        </>
      )}
    </div>
  );
}
