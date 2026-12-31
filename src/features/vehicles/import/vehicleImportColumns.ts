export type VehicleImportColumnDef = {
  field: string;
  header: string;
  required?: boolean;
  example?: string;
  coerce?: "number" | "boolean";
};

/** Columns for vehicle import template / file parsing (create-only). */
export const VEHICLE_IMPORT_COLUMNS: VehicleImportColumnDef[] = [
  {
    field: "registrationNumber",
    header: "Registration Number",
    required: true,
    example: "TS09AB1234",
  },
  {
    field: "hubName",
    header: "Hub",
    required: true,
    example: "Guntur",
  },
  { field: "make", header: "Make", example: "Ather" },
  { field: "model", header: "Model", example: "450X" },
  { field: "year", header: "Year", example: "2024", coerce: "number" },
  { field: "color", header: "Color", example: "White" },
  { field: "vin", header: "VIN", example: "MA1TA2ABCD1234567" },
  { field: "acquiredAt", header: "Acquired At", example: "15-01-2024" },
  { field: "isActive", header: "Is Active", example: "true", coerce: "boolean" },
  {
    field: "batteryType",
    header: "Battery Type",
    required: true,
    example: "SINGLE_BATTERY",
  },
  {
    field: "batteryCapacity",
    header: "Battery Capacity",
    example: "40Ah",
  },
  {
    field: "nominalRange",
    header: "Nominal Range",
    example: "120",
    coerce: "number",
  },
  { field: "chargingOptions", header: "Charging Options", example: "fast" },
  {
    field: "chargerProvided",
    header: "Charger Provided",
    example: "true",
    coerce: "boolean",
  },
  {
    field: "registrationType",
    header: "Registration Type",
    example: "commercial",
  },
  { field: "ownershipType", header: "Ownership Type", example: "owned" },
  { field: "dateOfPurchase", header: "Date of Purchase", example: "01-01-2024" },
  { field: "dateOfDelivery", header: "Date of Delivery", example: "10-01-2024" },
  {
    field: "dateOfRegistration",
    header: "Date of Registration",
    example: "20-01-2024",
  },
  {
    field: "dateOfOperation",
    header: "Date of Operation",
    example: "01-02-2024",
  },
  {
    field: "warrantyStartDate",
    header: "Warranty Start",
    example: "01-01-2024",
  },
  { field: "warrantyEndDate", header: "Warranty End", example: "01-01-2027" },
  {
    field: "telematicsExpiryDate",
    header: "Telematics Expiry",
    example: "31-12-2026",
  },
  { field: "loanProvider", header: "Loan Provider", example: "HDFC" },
  { field: "emiAmount", header: "EMI Amount", example: "15000", coerce: "number" },
  {
    field: "tenurePeriod",
    header: "Tenure Period (months)",
    example: "48",
    coerce: "number",
  },
  { field: "emiDueDate", header: "EMI Due Date", example: "05-02-2024" },
  {
    field: "insurancePolicyNumber",
    header: "Insurance Policy Number",
    example: "POL123",
  },
  {
    field: "insuranceProvider",
    header: "Insurance Provider",
    example: "ICICI Lombard",
  },
  {
    field: "insurancePolicyType",
    header: "Insurance Policy Type",
    example: "comprehensive",
  },
  {
    field: "insuranceValidFrom",
    header: "Insurance Valid From",
    example: "01-01-2024",
  },
  {
    field: "insuranceValidTo",
    header: "Insurance Valid To",
    example: "01-01-2025",
  },
  {
    field: "insurancePremiumAmount",
    header: "Insurance Premium",
    example: "8000",
    coerce: "number",
  },
  { field: "insuranceStatus", header: "Insurance Status", example: "active" },
  {
    field: "insuranceThirdParty",
    header: "Insurance Third Party",
    example: "yes",
  },
];

export const VEHICLE_IMPORT_DATE_FIELDS = [
  "acquiredAt",
  "dateOfPurchase",
  "dateOfDelivery",
  "dateOfRegistration",
  "dateOfOperation",
  "warrantyStartDate",
  "warrantyEndDate",
  "telematicsExpiryDate",
  "emiDueDate",
  "insuranceValidFrom",
  "insuranceValidTo",
];

const VEHICLE_IMPORT_ALLOWED: Record<string, string> = {
  registrationNumber: "Up to 10 letters and digits, e.g. TS09AB1234",
  hubName: "Existing hub name",
  year: `Whole number from 1900 to ${new Date().getFullYear() + 1}`,
  batteryType: "SINGLE_BATTERY, DOUBLE_BATTERY",
  batteryCapacity: "Text, up to 50 characters",
  nominalRange: "Whole number, 0 or more",
  tenurePeriod: "Whole number of months, 0 or more",
};

export function getVehicleImportAllowed(col: VehicleImportColumnDef): string {
  if (VEHICLE_IMPORT_ALLOWED[col.field]) return VEHICLE_IMPORT_ALLOWED[col.field];
  if (VEHICLE_IMPORT_DATE_FIELDS.includes(col.field)) return "DD-MM-YYYY";
  if (col.coerce === "boolean") return "true, false";
  if (col.coerce === "number") return "Number, 0 or more";
  return "Text";
}

export function getVehicleImportHeaderMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const col of VEHICLE_IMPORT_COLUMNS) {
    map.set(col.header.toLowerCase(), col.field);
    map.set(col.field.toLowerCase(), col.field);
  }
  // Why: the operational sheet labels this column Hub; the API looks up hub names.
  map.set("hub name", "hubName");
  return map;
}

export function getVehicleImportCoerceMap(): Map<string, "number" | "boolean"> {
  const map = new Map<string, "number" | "boolean">();
  for (const col of VEHICLE_IMPORT_COLUMNS) {
    if (col.coerce) map.set(col.field, col.coerce);
  }
  return map;
}
