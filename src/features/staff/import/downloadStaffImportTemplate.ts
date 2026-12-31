import { buildImportInstructions } from "@/features/shared/utils/importRows";
import { STAFF_IMPORT_COLUMNS } from "./staffImportColumns";

function buildTemplateRows(): string[][] {
  const headers = STAFF_IMPORT_COLUMNS.map((col) => col.header);
  const exampleRow = STAFF_IMPORT_COLUMNS.map((col) => col.example ?? "");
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

export function downloadStaffImportTemplateCsv(): void {
  const [headers, exampleRow] = buildTemplateRows();
  const csv = buildCsvContent(headers, [exampleRow]);
  const blob = new Blob([csv], { type: "text/csv" });
  triggerDownload(blob, "staff-import-template.csv");
}

const TEXT_HEADERS = new Set([
  "Phone Number",
  "Alternate Phone",
  "Emergency Contact Phone",
  "Aadhar Number",
  "Bank Account Number",
  "Address Postal Code",
]);

export async function downloadStaffImportTemplateXlsx(): Promise<void> {
  // Why: defer xlsx until the user requests an Excel template (web.dev reduce unused JS).
  const XLSX = await import("xlsx");
  const [headers, exampleRow] = buildTemplateRows();
  const worksheet = XLSX.utils.aoa_to_sheet([headers, exampleRow]);
  // Why: Excel turns 12-digit Aadhaar and account numbers into scientific notation.
  headers.forEach((header, columnIndex) => {
    if (!TEXT_HEADERS.has(header)) return;
    const address = XLSX.utils.encode_cell({ r: 1, c: columnIndex });
    const value = worksheet[address]?.v;
    worksheet[address] = {
      t: "s",
      v: value == null ? "" : String(value),
      z: "@",
    };
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(buildImportInstructions(STAFF_IMPORT_COLUMNS)),
    "Instructions",
  );
  XLSX.writeFile(workbook, "staff-import-template.xlsx");
}
