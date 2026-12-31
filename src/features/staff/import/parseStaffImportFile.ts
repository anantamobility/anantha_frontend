import { normalizeImportDate, normalizeImportEnum } from "@/features/shared/utils/importRows";
import {
  getStaffImportHeaderMap,
  STAFF_IMPORT_COLUMNS,
  STAFF_IMPORT_DATE_FIELDS,
} from "./staffImportColumns";

export type StaffImportParsedRow = Record<string, string | null>;

const ENUM_FIELDS = new Set([
  "roleName",
  "gender",
  "status",
  "employmentType",
  "workMode",
]);
const UPPERCASE_FIELDS = new Set(["panNumber", "bankIfsc"]);
const PHONE_FIELDS = new Set([
  "phoneNumber",
  "alternatePhone",
  "emergencyContactPhone",
]);
const DATE_FIELDS = new Set(STAFF_IMPORT_DATE_FIELDS);
const REQUIRED_FIELDS = STAFF_IMPORT_COLUMNS.filter((col) => col.required).map(
  (col) => col.field,
);
const HEADER_BY_FIELD = new Map(
  STAFF_IMPORT_COLUMNS.map((col) => [col.field, col.header]),
);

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
  if (typeof value === "number" && Number.isFinite(value)) {
    // Why: Excel stores Aadhaar and account numbers as numbers. String() can
    // keep the full integer, but scientific text must not be invented here.
    if (Number.isInteger(value)) {
      return value.toLocaleString("en-US", {
        useGrouping: false,
        maximumFractionDigits: 0,
      });
    }
    return String(value);
  }
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

/** Convert Date, Excel serial, or dd/mm/yyyy to YYYY-MM-DD. Unrecognized values stay so the backend can report them. */
function convertStaffImportDate(value: unknown): string | null {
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

function normalizeValue(field: string, value: string): string {
  if (ENUM_FIELDS.has(field)) return normalizeImportEnum(value);
  if (UPPERCASE_FIELDS.has(field)) return value.toUpperCase();
  if (PHONE_FIELDS.has(field)) return value.replace(/[\s-]/g, "");
  if (field === "aadharNumber" || field === "bankAccountNumber") {
    return value.replace(/[\s-]/g, "");
  }
  return value;
}

function normalizeRowKeys(
  row: Record<string, unknown>,
  headerMap: Map<string, string>,
): StaffImportParsedRow {
  const normalized: StaffImportParsedRow = {};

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
      normalized[field] = convertStaffImportDate(value);
      continue;
    }

    const text = stringifyImportCell(value);
    if (!text) {
      normalized[field] = null;
      continue;
    }

    normalized[field] = normalizeValue(field, text);
  }

  return normalized;
}

function isRowEmpty(row: StaffImportParsedRow): boolean {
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

function mappedFields(
  headers: unknown[],
  headerMap: Map<string, string>,
): Set<string> {
  const fields = new Set<string>();
  for (const header of headers) {
    const key = String(header ?? "").trim().toLowerCase();
    const field = key ? headerMap.get(key) : undefined;
    if (field) fields.add(field);
  }
  return fields;
}

function requireStaffHeaders(
  headers: unknown[],
  headerMap: Map<string, string>,
): void {
  if (countMappedHeaders(headers, headerMap) === 0) {
    throw new Error(
      "No staff columns found. Put the staff headers on the first row of the data sheet.",
    );
  }

  const present = mappedFields(headers, headerMap);
  const missing = REQUIRED_FIELDS.filter((field) => !present.has(field)).map(
    (field) => HEADER_BY_FIELD.get(field) ?? field,
  );
  if (missing.length > 0) {
    throw new Error(`Missing required staff columns: ${missing.join(", ")}.`);
  }
}

function parseSheetRows(
  rows: Record<string, unknown>[],
  headerMap: Map<string, string>,
): StaffImportParsedRow[] {
  return rows
    .map((row) => normalizeRowKeys(row, headerMap))
    .filter((row) => !isRowEmpty(row));
}

export async function parseStaffImportFile(
  file: File,
): Promise<StaffImportParsedRow[]> {
  const headerMap = getStaffImportHeaderMap();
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

    requireStaffHeaders(parsed.meta.fields ?? [], headerMap);
    return parseSheetRows(parsed.data, headerMap);
  }

  if (ext === "xlsx" || ext === "xls") {
    // Why: xlsx must not sit on the critical path (web.dev reduce unused JS / Vite dynamic import).
    const XLSX = await import("xlsx");
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
    if (workbook.SheetNames.length === 0) {
      throw new Error("Excel file has no sheets.");
    }

    // Why: workbooks often keep notes or instructions on the first sheet and
    // the staff rows on a later sheet. Always reading sheet 1 drops every row.
    let bestSheetName = "";
    let bestScore = 0;
    let bestHeaders: unknown[] = [];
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
        bestHeaders = headerRow;
      }
    }

    if (!bestSheetName || bestScore === 0) {
      throw new Error(
        "No staff columns found. Put the staff headers on the first row of the data sheet.",
      );
    }

    requireStaffHeaders(bestHeaders, headerMap);

    const sheet = workbook.Sheets[bestSheetName];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: null,
      raw: true,
    });

    return parseSheetRows(json, headerMap);
  }

  throw new Error("Unsupported file type. Upload a .csv or .xlsx file.");
}

export function getStaffImportAcceptTypes(): string {
  return ".csv,.xlsx,.xls";
}
