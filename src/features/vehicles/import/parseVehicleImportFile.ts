import { normalizeVehicleRegistration } from "@/features/shared/utils/formValues";
import {
  normalizeImportDate,
  normalizeImportEnum,
} from "@/features/shared/utils/importRows";
import {
  getVehicleImportCoerceMap,
  getVehicleImportHeaderMap,
  VEHICLE_IMPORT_DATE_FIELDS,
} from "./vehicleImportColumns";

export type VehicleImportParsedRow = Record<
  string,
  string | number | boolean | null
>;

const DATE_FIELDS = new Set(VEHICLE_IMPORT_DATE_FIELDS);

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function ymd(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
}

function ymdFromJsDate(date: Date): string | null {
  if (Number.isNaN(date.getTime())) return null;
  // Why: SheetJS cellDates can land ~10s before local midnight, which would
  // otherwise emit the previous calendar day.
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const nextMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const chosen =
    nextMidnight.getTime() - date.getTime() < date.getTime() - localMidnight.getTime()
      ? nextMidnight
      : localMidnight;
  return ymd(chosen.getFullYear(), chosen.getMonth() + 1, chosen.getDate());
}

function excelSerialToYmd(serial: number): string | null {
  if (!Number.isFinite(serial)) return null;
  // Why: 25569 is the Excel serial for 1970-01-01, including the 1900 leap-year bug.
  const utcMs = Math.round((serial - 25569) * 86400 * 1000);
  const date = new Date(utcMs);
  if (Number.isNaN(date.getTime())) return null;
  return ymd(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function stringifyImportCell(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

/** Convert Date, Excel serial, or dd/mm/yyyy to YYYY-MM-DD. Unrecognized values stay so the backend can report them. */
function convertVehicleImportDate(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) {
    return ymdFromJsDate(value) ?? stringifyImportCell(value);
  }
  if (typeof value === "number") {
    return excelSerialToYmd(value) ?? stringifyImportCell(value);
  }
  const raw = stringifyImportCell(value);
  if (!raw) return null;
  return normalizeImportDate(raw) ?? raw;
}

function coerceValue(
  field: string,
  value: string | number | null,
  coerceMap: Map<string, "number" | "boolean">,
): string | number | boolean | null {
  if (value === null || value === "") return null;

  const text = String(value).trim();
  if (field === "registrationNumber") return normalizeVehicleRegistration(text);
  if (field === "batteryType") {
    const batteryType = normalizeImportEnum(text);
    return batteryType === "SINGLE" || batteryType === "DOUBLE"
      ? `${batteryType}_BATTERY`
      : batteryType;
  }

  const kind = coerceMap.get(field);
  if (!kind) {
    return typeof value === "number" ? value : text;
  }

  // Why: unparseable values are kept so the backend reports them per row.
  if (kind === "number") {
    const num = typeof value === "number" ? value : Number(text);
    return Number.isFinite(num) ? num : text;
  }

  const raw = text.toLowerCase();
  if (["true", "1", "yes", "y"].includes(raw)) return true;
  if (["false", "0", "no", "n"].includes(raw)) return false;
  return text;
}

function normalizeRowKeys(
  row: Record<string, unknown>,
  headerMap: Map<string, string>,
  coerceMap: Map<string, "number" | "boolean">,
): VehicleImportParsedRow {
  const normalized: VehicleImportParsedRow = {};

  for (const [key, value] of Object.entries(row)) {
    const trimmedKey = key.trim();
    if (!trimmedKey) continue;

    const field = headerMap.get(trimmedKey.toLowerCase());
    if (!field) continue;

    if (value === null || value === undefined || value === "") {
      normalized[field] = null;
      continue;
    }

    if (DATE_FIELDS.has(field)) {
      normalized[field] = convertVehicleImportDate(value);
      continue;
    }

    const asPrimitive =
      typeof value === "number" || typeof value === "boolean"
        ? value
        : stringifyImportCell(value);

    if (typeof asPrimitive === "boolean") {
      normalized[field] = asPrimitive;
      continue;
    }

    normalized[field] = coerceValue(field, asPrimitive, coerceMap);
  }

  return normalized;
}

function isRowEmpty(row: VehicleImportParsedRow): boolean {
  return Object.values(row).every((v) => v === null || v === "");
}

function countMappedHeaders(
  headers: unknown[],
  headerMap: Map<string, string>,
): number {
  let count = 0;
  for (const header of headers) {
    const key = String(header ?? "").trim().toLowerCase();
    if (key && headerMap.has(key)) count += 1;
  }
  return count;
}

function requireVehicleHeaders(
  headers: unknown[],
  headerMap: Map<string, string>,
): void {
  if (countMappedHeaders(headers, headerMap) === 0) {
    throw new Error(
      "No vehicle columns found. Put the vehicle headers on the first row of the data sheet.",
    );
  }
}

function parseSheetRows(
  rows: Record<string, unknown>[],
  headerMap: Map<string, string>,
  coerceMap: Map<string, "number" | "boolean">,
): VehicleImportParsedRow[] {
  return rows
    .map((row) => normalizeRowKeys(row, headerMap, coerceMap))
    .filter((row) => !isRowEmpty(row));
}

export async function parseVehicleImportFile(
  file: File,
): Promise<VehicleImportParsedRow[]> {
  const headerMap = getVehicleImportHeaderMap();
  const coerceMap = getVehicleImportCoerceMap();
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "csv") {
    // Why: papaparse stays off the critical path until Import runs (web.dev reduce unused JS).
    const Papa = (await import("papaparse")).default;
    const text = await file.text();
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
    });

    if (parsed.errors.length > 0) {
      throw new Error(parsed.errors[0]?.message ?? "Failed to parse CSV file.");
    }

    requireVehicleHeaders(parsed.meta.fields ?? [], headerMap);
    return parseSheetRows(parsed.data, headerMap, coerceMap);
  }

  if (ext === "xlsx" || ext === "xls") {
    // Why: xlsx must not sit on the critical path (web.dev reduce unused JS / Vite dynamic import).
    const XLSX = await import("xlsx");
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
    if (workbook.SheetNames.length === 0) {
      throw new Error("Excel file has no sheets.");
    }

    // Why: workbooks can keep a notes or leftover sheet beside the vehicle rows.
    // Always reading sheet 1 can drop every usable row.
    let bestSheetName = "";
    let bestScore = 0;
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const [headerRow = []] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: null,
      });
      const score = countMappedHeaders(headerRow, headerMap);
      if (score > bestScore) {
        bestScore = score;
        bestSheetName = sheetName;
      }
    }

    if (!bestSheetName || bestScore === 0) {
      throw new Error(
        "No vehicle columns found. Put the vehicle headers on the first row of the data sheet.",
      );
    }

    const sheet = workbook.Sheets[bestSheetName];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: null,
      raw: true,
    });

    return parseSheetRows(json, headerMap, coerceMap);
  }

  throw new Error("Unsupported file type. Upload a .csv or .xlsx file.");
}

export function getVehicleImportAcceptTypes(): string {
  return ".csv,.xlsx,.xls";
}
