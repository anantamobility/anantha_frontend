export type StaffImportColumnDef = {
  field: string;
  header: string;
  required?: boolean;
  example?: string;
  allowed?: string;
};

const DATE = "DD-MM-YYYY";
const PHONE = "7 to 15 digits, optional leading +";

/** Columns for staff import template / file parsing (create-only). */
export const STAFF_IMPORT_COLUMNS: StaffImportColumnDef[] = [
  { field: "fullName", header: "Full Name", required: true, example: "Anita Rao" },
  {
    field: "gender",
    header: "Gender",
    required: true,
    example: "FEMALE",
    allowed: "MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY",
  },
  {
    field: "phoneNumber",
    header: "Phone Number",
    required: true,
    example: "9876543210",
    allowed: PHONE,
  },
  {
    field: "roleName",
    header: "Role",
    required: true,
    example: "SUPERVISOR",
    allowed: "SUPERVISOR, ADMIN (only an admin can assign ADMIN)",
  },
  { field: "email", header: "Email", example: "anita@example.com" },
  {
    field: "hubName",
    header: "Hub",
    example: "Guntur",
    allowed: "Existing hub name",
  },
  {
    field: "employeeCode",
    header: "Employee Code",
    example: "",
    allowed: "Leave blank to generate automatically",
  },
  { field: "dateOfBirth", header: "Date of Birth", example: "10-04-1992", allowed: DATE },
  { field: "department", header: "Department", example: "Operations" },
  { field: "jobTitle", header: "Job Title", example: "Hub Supervisor" },
  {
    field: "status",
    header: "Status",
    example: "ACTIVE",
    allowed: "ACTIVE, INACTIVE, SUSPENDED (blank means ACTIVE)",
  },
  {
    field: "employmentType",
    header: "Employment Type",
    example: "FULL_TIME",
    allowed: "INTERN, TRAINEE, FULL_TIME, PART_TIME, CONSULTANT",
  },
  {
    field: "workMode",
    header: "Work Mode",
    example: "ONSITE",
    allowed: "REMOTE, ONSITE, HYBRID",
  },
  {
    field: "educationalQualification",
    header: "Educational Qualification",
    example: "B.Com",
  },
  { field: "bloodGroup", header: "Blood Group", example: "O+" },
  { field: "addressLine1", header: "Address Line 1", example: "12 MG Road" },
  { field: "addressLine2", header: "Address Line 2", example: "Near Metro" },
  { field: "addressCity", header: "Address City", example: "Hyderabad" },
  { field: "addressState", header: "Address State", example: "Telangana" },
  { field: "addressPostalCode", header: "Address Postal Code", example: "500001" },
  { field: "addressCountry", header: "Address Country", example: "India" },
  { field: "alternatePhone", header: "Alternate Phone", example: "", allowed: PHONE },
  { field: "emergencyContactName", header: "Emergency Contact Name", example: "Sita" },
  {
    field: "emergencyContactPhone",
    header: "Emergency Contact Phone",
    example: "9876500000",
    allowed: PHONE,
  },
  { field: "anniversary", header: "Anniversary", example: "", allowed: DATE },
  { field: "dateOfJoining", header: "Date of Joining", example: "01-01-2025", allowed: DATE },
  {
    field: "probationEndDate",
    header: "Probation End Date",
    example: "30-06-2025",
    allowed: DATE,
  },
  {
    field: "dateOfLastWorkingDay",
    header: "Date of Last Working Day",
    example: "",
    allowed: DATE,
  },
  { field: "dateOfRelieving", header: "Date of Relieving", example: "", allowed: DATE },
  { field: "aadharNumber", header: "Aadhar Number", example: "123456789012" },
  { field: "panNumber", header: "PAN Number", example: "ABCDE1234F" },
  { field: "bankName", header: "Bank Name", example: "HDFC" },
  { field: "branch", header: "Branch", example: "Madhapur" },
  { field: "bankAccountNumber", header: "Bank Account Number", example: "123456789012" },
  { field: "bankIfsc", header: "Bank IFSC", example: "HDFC0001234" },
  { field: "bankHolderName", header: "Bank Holder Name", example: "Anita Rao" },
];

export const STAFF_IMPORT_DATE_FIELDS = STAFF_IMPORT_COLUMNS.filter(
  (col) => col.allowed === DATE,
).map((col) => col.field);

export function getStaffImportHeaderMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const col of STAFF_IMPORT_COLUMNS) {
    map.set(col.header.toLowerCase(), col.field);
    map.set(col.field.toLowerCase(), col.field);
  }
  // Why: older templates labeled this column Hub Code; lookup is by hub name.
  map.set("hub name", "hubName");
  map.set("hubname", "hubName");
  map.set("hub code", "hubName");
  map.set("hubcode", "hubName");
  return map;
}
