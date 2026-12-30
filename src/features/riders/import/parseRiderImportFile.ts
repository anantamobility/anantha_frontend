import { normalizeImportEnum } from "@/features/shared/utils/importRows";
import { getRiderImportHeaderMap } from "./riderImportColumns";

export type RiderImportParsedRow = Record<string, string | null>;

const ENUM_FIELDS = new Set(["rentalType", "b2cMode", "b2bRiderMgmt", "gender"]);
const UPPERCASE_FIELDS = new Set(["panNumber", "bankIfsc"]);
const PHONE_FIELDS = new Set(["phoneNumber", "emergencyContactPhone"]);

function normalizeValue(field: string, value: string): string {
  if (ENUM_FIELDS.has(field)) return normalizeImportEnum(value);
  if (UPPERCASE_FIELDS.has(field)) return value.toUpperCase();
  if (PHONE_FIELDS.has(field)) return value.replace(/[\s-]/g, "");
  return value;
}

function normalizeRowKeys(
  row: Record<string, unknown>,
  headerMap: Map<string, string>,
): RiderImportParsedRow {
  const normalized: RiderImportParsedRow = {};

  for (const [key, value] of Object.entries(row)) {
    const trimmedKey = key.trim();
    if (!trimmedKey) continue;

    const field = headerMap.get(trimmedKey.toLowerCase());
    if (!field) continue;

    if (value === null || value === undefined || value === "") {
      normalized[field] = null;
      continue;
    }

    normalized[field] = normalizeValue(field, String(value).trim());
  }

  // Why: source sheets often fill both mode columns on every row. The API
  // rejects the mode that does not belong to the rental type.
  if (normalized.rentalType === "B2B") normalized.b2cMode = null;
  if (normalized.rentalType === "B2C") normalized.b2bRiderMgmt = null;

  return normalized;
}

function isRowEmpty(row: RiderImportParsedRow): boolean {
  return Object.values(row).every((value) => value === null || value === "");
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

function requireRiderHeaders(
  headers: unknown[],
  headerMap: Map<string, string>,
): void {
  if (countMappedHeaders(headers, headerMap) === 0) {
    throw new Error(
      "No rider columns found. Put the rider headers on the first row of the data sheet.",
    );
  }
}

function parseSheetRows(
  rows: Record<string, unknown>[],
  headerMap: Map<string, string>,
): RiderImportParsedRow[] {
  return rows
    .map((row) => normalizeRowKeys(row, headerMap))
    .filter((row) => !isRowEmpty(row));
}

export async function parseRiderImportFile(
  file: File,
): Promise<RiderImportParsedRow[]> {
  const headerMap = getRiderImportHeaderMap();
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "csv") {
    // Why: papaparse stays off the critical path until Import runs (web.dev reduce unused JS).
    const Papa = (await import("papaparse")).default;
    const text = await file.text();
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
    });

    if (parsed.errors.length > 0) {
      throw new Error(parsed.errors[0]?.message ?? "Failed to parse CSV file.");
    }

    requireRiderHeaders(parsed.meta.fields ?? [], headerMap);
    return parseSheetRows(parsed.data, headerMap);
  }

  if (ext === "xlsx" || ext === "xls") {
    // Why: xlsx must not sit on the critical path (web.dev reduce unused JS / Vite dynamic import).
    const XLSX = await import("xlsx");
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    if (workbook.SheetNames.length === 0) {
      throw new Error("Excel file has no sheets.");
    }

    // Why: workbooks often keep notes or instructions on the first sheet and
    // the rider rows on a later sheet. Always reading sheet 1 drops every row.
    let bestSheetName = "";
    let bestScore = 0;
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const [headerRow = []] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: "",
      });
      const score = countMappedHeaders(headerRow, headerMap);
      if (score > bestScore) {
        bestScore = score;
        bestSheetName = sheetName;
      }
    }

    if (!bestSheetName || bestScore === 0) {
      throw new Error(
        "No rider columns found. Put the rider headers on the first row of the data sheet.",
      );
    }

    const sheet = workbook.Sheets[bestSheetName];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
      raw: false,
    });

    return parseSheetRows(json, headerMap);
  }

  throw new Error("Unsupported file type. Upload a .csv or .xlsx file.");
}

export function getRiderImportAcceptTypes(): string {
  return ".csv,.xlsx,.xls";
}
