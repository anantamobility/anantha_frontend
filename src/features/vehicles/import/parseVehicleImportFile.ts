import { normalizeVehicleRegistration } from "@/features/shared/utils/formValues";
import { normalizeImportEnum } from "@/features/shared/utils/importRows";
import {
  getVehicleImportCoerceMap,
  getVehicleImportHeaderMap,
} from "./vehicleImportColumns";

export type VehicleImportParsedRow = Record<
  string,
  string | number | boolean | null
>;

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

    const asPrimitive =
      typeof value === "number" || typeof value === "boolean"
        ? value
        : String(value).trim();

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

    return parsed.data
      .map((row) => normalizeRowKeys(row, headerMap, coerceMap))
      .filter((row) => !isRowEmpty(row));
  }

  if (ext === "xlsx" || ext === "xls") {
    // Why: xlsx must not sit on the critical path (web.dev reduce unused JS / Vite dynamic import).
    const XLSX = await import("xlsx");
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) throw new Error("Excel file has no sheets.");

    const sheet = workbook.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
      raw: false,
    });

    return json
      .map((row) => normalizeRowKeys(row, headerMap, coerceMap))
      .filter((row) => !isRowEmpty(row));
  }

  throw new Error("Unsupported file type. Upload a .csv or .xlsx file.");
}

export function getVehicleImportAcceptTypes(): string {
  return ".csv,.xlsx,.xls";
}
