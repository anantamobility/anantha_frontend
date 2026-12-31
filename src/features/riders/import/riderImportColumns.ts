export type RiderImportColumnDef = {
  field: string;
  header: string;
  required?: boolean;
  example?: string;
  allowed?: string;
};

const DATE = "DD-MM-YYYY";
const PHONE = "7 to 15 digits, optional leading +";

/** Columns for rider import template / file parsing (create-only). */
export const RIDER_IMPORT_COLUMNS: RiderImportColumnDef[] = [
  { field: "fullName", header: "Full Name", required: true, example: "Ravi Kumar" },
  {
    field: "phoneNumber",
    header: "Phone Number",
    required: true,
    example: "9876543210",
    allowed: PHONE,
  },
  {
    field: "rentalType",
    header: "Rental Type",
    required: true,
    example: "B2C",
    allowed: "B2C, B2B",
  },
  {
    field: "b2cMode",
    header: "B2C Mode",
    example: "INDIVIDUAL_RIDER",
    allowed: "INDIVIDUAL_RIDER (required for B2C, blank for B2B)",
  },
  {
    field: "b2bRiderMgmt",
    header: "B2B Rider Mgmt",
    example: "",
    allowed: "CLIENT_MANAGED, AML_MANAGED (required for B2B, blank for B2C)",
  },
  {
    field: "clientName",
    header: "Client",
    example: "BigBasket",
    allowed: "Existing client name (required for B2B)",
  },
  {
    field: "hubName",
    header: "Hub",
    required: true,
    example: "Guntur",
    allowed: "Existing hub name",
  },
  { field: "email", header: "Email", example: "ravi@example.com" },
  { field: "dateOfBirth", header: "Date of Birth", example: "15-01-1995", allowed: DATE },
  {
    field: "gender",
    header: "Gender",
    example: "MALE",
    allowed: "MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY",
  },
  { field: "addressLine1", header: "Address Line 1", example: "12 MG Road" },
  { field: "addressLine2", header: "Address Line 2", example: "Near Metro" },
  { field: "addressCity", header: "Address City", example: "Hyderabad" },
  { field: "addressState", header: "Address State", example: "Telangana" },
  {
    field: "addressPostalCode",
    header: "Address Postal Code",
    example: "500001",
  },
  { field: "addressCountry", header: "Address Country", example: "India" },
  {
    field: "emergencyContactName",
    header: "Emergency Contact Name",
    example: "Sita",
  },
  {
    field: "emergencyContactPhone",
    header: "Emergency Contact Phone",
    example: "9876500000",
    allowed: PHONE,
  },
  { field: "aadharNumber", header: "Aadhar Number", example: "123456789012" },
  { field: "panNumber", header: "PAN Number", example: "ABCDE1234F" },
  { field: "licenseNumber", header: "License Number", example: "TS123456" },
  {
    field: "medicalReportExpiryDate",
    header: "Medical Report Expiry",
    example: "31-12-2026",
    allowed: DATE,
  },
  { field: "agreementDate", header: "Agreement Date", example: "01-01-2024", allowed: DATE },
  {
    field: "policeVerificationValidUpto",
    header: "Police Verification Valid Upto",
    example: "30-06-2026",
    allowed: DATE,
  },
  {
    field: "backgroundVerificationExpiryDate",
    header: "BGV Expiry",
    example: "30-06-2026",
    allowed: DATE,
  },
  {
    field: "dateOfLastWorkingDay",
    header: "Date of Last Working Day",
    example: "",
    allowed: DATE,
  },
  { field: "bankName", header: "Bank Name", example: "HDFC" },
  { field: "branch", header: "Branch", example: "Madhapur" },
  { field: "bankIfsc", header: "Bank IFSC", example: "HDFC0001234" },
];

export const RIDER_IMPORT_DATE_FIELDS = RIDER_IMPORT_COLUMNS.filter(
  (col) => col.allowed === DATE,
).map((col) => col.field);

export function getRiderImportHeaderMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const col of RIDER_IMPORT_COLUMNS) {
    map.set(col.header.toLowerCase(), col.field);
    map.set(col.field.toLowerCase(), col.field);
  }
  // Why: older templates used Client Code / Hub Code; the API now looks up names.
  map.set("client code", "clientName");
  map.set("hub code", "hubName");
  map.set("clientcode", "clientName");
  map.set("hubcode", "hubName");
  return map;
}
