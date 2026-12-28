import { buildImportInstructions } from "@/features/shared/utils/importRows";
import { BATTERY_IMPORT_COLUMNS } from "./batteryImportColumns";

function buildTemplateRows(): string[][] {
  const headers = BATTERY_IMPORT_COLUMNS.map((col) => col.header);
  const exampleRow = BATTERY_IMPORT_COLUMNS.map((col) => col.example ?? "");
  return [headers, exampleRow];
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function buildCsvContent(headers: string[], rows: string[][]): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `${lines.join("\n")}\n`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.URL.revokeObjectURL(url);
}

export function downloadBatteryImportTemplateCsv(): void {
  const [headers, exampleRow] = buildTemplateRows();
  const csv = buildCsvContent(headers, [exampleRow]);
  const blob = new Blob([csv], { type: "text/csv" });
  triggerDownload(blob, "batteries-import-template.csv");
}

export async function downloadBatteryImportTemplateXlsx(): Promise<void> {
  // Why: defer xlsx until the user requests an Excel template (web.dev reduce unused JS).
  const XLSX = await import("xlsx");
  const [headers, exampleRow] = buildTemplateRows();
  const worksheet = XLSX.utils.aoa_to_sheet([headers, exampleRow]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(buildImportInstructions(BATTERY_IMPORT_COLUMNS)),
    "Instructions",
  );
  XLSX.writeFile(workbook, "batteries-import-template.xlsx");
}
