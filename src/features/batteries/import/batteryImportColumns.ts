export type BatteryImportColumnDef = {
  field: string;
  header: string;
  required?: boolean;
  example?: string;
  allowed?: string;
};

/** Columns for battery import template / file parsing (create-only). */
export const BATTERY_IMPORT_COLUMNS: BatteryImportColumnDef[] = [
  {
    field: "batteryNumber",
    header: "Battery Number",
    required: true,
    example: "BAT-0001",
    allowed: "Unique text, up to 100 characters",
  },
  { field: "brand", header: "Brand", example: "Exide", allowed: "Text, up to 100 characters" },
  {
    field: "modelNumber",
    header: "Model Number",
    example: "LFP-60V",
    allowed: "Text, up to 100 characters",
  },
  {
    field: "isActive",
    header: "Is Active",
    example: "true",
    allowed: "true, false, active, inactive (blank means true)",
  },
];

export function getBatteryImportHeaderMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const col of BATTERY_IMPORT_COLUMNS) {
    map.set(col.header.toLowerCase(), col.field);
    map.set(col.field.toLowerCase(), col.field);
  }
  map.set("active", "isActive");
  return map;
}
