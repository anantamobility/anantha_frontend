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
  { field: "make", header: "Make", example: "Ather" },
  { field: "model", header: "Model", example: "450X" },
  { field: "year", header: "Year", example: "2024", coerce: "number" },
  { field: "color", header: "Color", example: "White" },
  { field: "vin", header: "VIN", example: "MA1TA2ABCD1234567" },
  { field: "acquiredAt", header: "Acquired At", example: "2024-01-15" },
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
    example: "40",
    coerce: "number",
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
  { field: "dateOfPurchase", header: "Date of Purchase", example: "2024-01-01" },
  { field: "dateOfDelivery", header: "Date of Delivery", example: "2024-01-10" },
  {
    field: "dateOfRegistration",
    header: "Date of Registration",
    example: "2024-01-20",
  },
  {
    field: "dateOfOperation",
    header: "Date of Operation",
    example: "2024-02-01",
  },
  {
    field: "warrantyStartDate",
    header: "Warranty Start",
    example: "2024-01-01",
  },
  { field: "warrantyEndDate", header: "Warranty End", example: "2027-01-01" },
  {
    field: "telematicsExpiryDate",
    header: "Telematics Expiry",
    example: "2026-12-31",
  },
  { field: "loanProvider", header: "Loan Provider", example: "HDFC" },
  { field: "emiAmount", header: "EMI Amount", example: "15000", coerce: "number" },
  {
    field: "tenurePeriod",
    header: "Tenure Period (months)",
    example: "48",
    coerce: "number",
  },
  { field: "emiDueDate", header: "EMI Due Date", example: "2024-02-05" },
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
    example: "2024-01-01",
  },
  {
    field: "insuranceValidTo",
    header: "Insurance Valid To",
    example: "2025-01-01",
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
  year: `Whole number from 1900 to ${new Date().getFullYear() + 1}`,
  batteryType: "SINGLE_BATTERY, DOUBLE_BATTERY",
  batteryCapacity: "Whole number, 0 or more",
  nominalRange: "Whole number, 0 or more",
  tenurePeriod: "Whole number of months, 0 or more",
};

export function getVehicleImportAllowed(col: VehicleImportColumnDef): string {
  if (VEHICLE_IMPORT_ALLOWED[col.field]) return VEHICLE_IMPORT_ALLOWED[col.field];
  if (VEHICLE_IMPORT_DATE_FIELDS.includes(col.field)) return "YYYY-MM-DD";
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
  return map;
}

export function getVehicleImportCoerceMap(): Map<string, "number" | "boolean"> {
  const map = new Map<string, "number" | "boolean">();
  for (const col of VEHICLE_IMPORT_COLUMNS) {
    if (col.coerce) map.set(col.field, col.coerce);
  }
  return map;
}
