import type { BatteryImportRow } from "../api/batteryImport.types";
import { getBatteryImportHeaderMap } from "./batteryImportColumns";

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") {
    // Why: String() switches to exponent notation for very large numbers.
    return value.toLocaleString("en-US", {
      useGrouping: false,
      maximumFractionDigits: 20,
    });
  }
  return String(value).trim();
}

function normalizeActive(text: string): string | boolean {
  const raw = text.toLowerCase();
  if (["true", "1", "yes", "y"].includes(raw)) return true;
  if (["false", "0", "no", "n"].includes(raw)) return false;
  return text;
}

function toImportRows(
  headers: string[],
  rows: Record<string, unknown>[],
): BatteryImportRow[] {
  const headerMap = getBatteryImportHeaderMap();
  const fieldFor = (header: string) => headerMap.get(header.trim().toLowerCase());

  if (!headers.some((header) => fieldFor(header) === "batteryNumber")) {
    throw new Error("Missing required column: Battery Number.");
  }

  return rows
    .map((row) => {
      const normalized: BatteryImportRow = {};
      for (const [key, value] of Object.entries(row)) {
        const field = fieldFor(key);
        if (!field) continue;
        const text = cellText(value);
        if (!text) normalized[field] = null;
        else normalized[field] = field === "isActive" ? normalizeActive(text) : text;
      }
      return normalized;
    })
    .filter((row) => Object.values(row).some((value) => value !== null));
}

export async function parseBatteryImportFile(file: File): Promise<BatteryImportRow[]> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "csv") {
    // Why: papaparse stays off the critical path until Import runs (web.dev reduce unused JS).
    const Papa = (await import("papaparse")).default;
    const parsed = Papa.parse<Record<string, unknown>>(await file.text(), {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
    });

    if (parsed.errors.length > 0) {
      throw new Error(parsed.errors[0]?.message ?? "Failed to parse CSV file.");
    }

    return toImportRows(parsed.meta.fields ?? [], parsed.data);
  }

  if (ext === "xlsx" || ext === "xls") {
    // Why: xlsx must not sit on the critical path (web.dev reduce unused JS / Vite dynamic import).
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) throw new Error("Excel file has no sheets.");

    const sheet = workbook.Sheets[sheetName];
    const [headerRow = []] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
    });
    // Why: raw values keep long numeric serials out of scientific notation.
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
      raw: true,
    });

    return toImportRows(headerRow.map(cellText), json);
  }

  throw new Error("Unsupported file type. Upload a .csv or .xlsx file.");
}

export function getBatteryImportAcceptTypes(): string {
  return ".csv,.xlsx,.xls";
}
