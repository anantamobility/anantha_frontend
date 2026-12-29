/** "individual rider" -> "INDIVIDUAL_RIDER" */
export function normalizeImportEnum(value: string): string {
  return value.trim().toUpperCase().replace(/[\s-]+/g, "_");
}

export function buildImportInstructions(
  columns: { header: string; required?: boolean; allowed?: string }[],
): string[][] {
  return [
    ["Column", "Required", "Allowed values"],
    ...columns.map((col) => [
      col.header,
      col.required ? "Yes" : "No",
      col.allowed ?? "Text",
    ]),
  ];
}

/**
 * Backend rejects the whole import body on schema errors as
 * "rows.0.field: message; rows.2.field: message".
 */
export function parseImportSchemaErrors(
  message: string,
  columns: { field: string; header: string }[],
): { rowIndex: number; errors: string[] }[] {
  const headerByField = new Map(columns.map((col) => [col.field, col.header]));
  const byRow = new Map<number, string[]>();
  for (const issue of message.split(/; (?=rows\.\d+)/)) {
    const match = issue.match(/^rows\.(\d+)(?:\.([^:]+))?: (.+)$/s);
    if (!match) return [];
    const rowIndex = Number(match[1]);
    const field = match[2];
    const label = field ? `${headerByField.get(field) ?? field}: ` : "";
    const errors = byRow.get(rowIndex) ?? [];
    errors.push(`${label}${match[3]}`);
    byRow.set(rowIndex, errors);
  }
  return [...byRow].map(([rowIndex, errors]) => ({ rowIndex, errors }));
}

/** Nothing is importable until the schema errors are fixed. */
export function importSchemaErrorResult(
  message: string,
  columns: { field: string; header: string }[],
  total: number,
) {
  const errors = parseImportSchemaErrors(message, columns);
  if (errors.length === 0) return null;
  return {
    summary: { total, valid: 0, invalid: errors.length },
    results: errors.map((row) => ({ ...row, ok: false })),
  };
}

/**
 * Strip empty/null import cells so Zod `.optional()` fields (non-nullable)
 * like vehicle `isActive` are omitted instead of sent as null.
 */
export function omitEmptyImportFields<T extends Record<string, unknown>>(
  row: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === null || value === undefined || value === "") continue;
    if (typeof value === "string" && value.trim() === "") continue;
    out[key] = typeof value === "string" ? value.trim() : value;
  }
  return out;
}

function toIsoDate(day: number, month: number, year: number): string | null {
  if (year < 1000 || year > 9999) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Import dates are DD-MM-YYYY. Sends YYYY-MM-DD for z.coerce.date(). Invalid values are kept so the backend reports them. */
export function normalizeImportDate(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;

  const raw = String(value).trim();
  if (!raw) return null;

  // Why: earlier templates used YYYY-MM-DD; keep those files importable.
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/);
  if (iso) {
    return toIsoDate(Number(iso[3]), Number(iso[2]), Number(iso[1])) ?? raw;
  }

  const dmy = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) {
    return toIsoDate(Number(dmy[1]), Number(dmy[2]), Number(dmy[3])) ?? raw;
  }

  return raw;
}

export function sanitizeImportRows<T extends Record<string, unknown>>(
  rows: T[],
  dateFields: string[] = [],
): Record<string, unknown>[] {
  const dateSet = new Set(dateFields);
  return rows.map((row) => {
    const next: Record<string, unknown> = { ...row };
    for (const field of dateSet) {
      if (field in next) {
        next[field] = normalizeImportDate(next[field]);
      }
    }
    return omitEmptyImportFields(next);
  });
}
