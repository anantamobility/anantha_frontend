import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { PaginatedListParams, PaginationMeta } from "@/features/shared/api/types";
import { sanitizeImportRows } from "@/features/shared/utils/importRows";
import type {
  StaffImportCommitResponse,
  StaffImportRow,
  StaffImportValidateResponse,
} from "./staffImport.types";

const STAFF_IMPORT_DATE_FIELDS = [
  "dateOfBirth",
  "anniversary",
  "dateOfJoining",
  "probationEndDate",
  "dateOfLastWorkingDay",
  "dateOfRelieving",
];

function prepareStaffImportRows(rows: StaffImportRow[]) {
  return sanitizeImportRows(
    rows as Record<string, unknown>[],
    STAFF_IMPORT_DATE_FIELDS,
  );
}

export type StaffAddress = {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};

export type StaffMember = {
  id: string;
  fullName: string;
  employeeCode?: string | null;
  gender: string;
  dateOfBirth?: string | null;
  department?: string | null;
  jobTitle?: string | null;
  hubId?: string | null;
  status: string;
  alternatePhone?: string | null;
  address?: StaffAddress | Record<string, unknown> | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  bloodGroup?: string | null;
  employmentType?: string | null;
  workMode?: string | null;
  educationalQualification?: string | null;
  anniversary?: string | null;
  dateOfJoining?: string | null;
  probationEndDate?: string | null;
  dateOfLastWorkingDay?: string | null;
  dateOfRelieving?: string | null;
  aadharNumber?: string | null;
  panNumber?: string | null;
  bankName?: string | null;
  branch?: string | null;
  bankAccountNumber?: string | null;
  bankIfsc?: string | null;
  bankHolderName?: string | null;
  userId?: string;
  user?: {
    id: string;
    email?: string | null;
    phoneNumber: string;
    status?: "ONBOARDING" | "ACTIVE" | "SUSPENDED" | string;
    role?: { id: string; name: string } | null;
  } | null;
};

export type StaffCreatePayload = {
  fullName: string;
  gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
  phoneNumber: string;
  email?: string | null;
  roleId?: string;
  roleName?: string;
  dateOfBirth?: string | null;
  department?: string | null;
  employeeCode?: string | null;
  hubId?: string | null;
  jobTitle?: string | null;
  status?: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  alternatePhone?: string | null;
  address?: StaffAddress | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  bloodGroup?: string | null;
  employmentType?:
    | "INTERN"
    | "TRAINEE"
    | "FULL_TIME"
    | "PART_TIME"
    | "CONSULTANT"
    | null;
  workMode?: "REMOTE" | "ONSITE" | "HYBRID" | null;
  educationalQualification?: string | null;
  anniversary?: string | null;
  dateOfJoining?: string | null;
  probationEndDate?: string | null;
  dateOfLastWorkingDay?: string | null;
  dateOfRelieving?: string | null;
  aadharNumber?: string | null;
  panNumber?: string | null;
  bankName?: string | null;
  branch?: string | null;
  bankAccountNumber?: string | null;
  bankIfsc?: string | null;
  bankHolderName?: string | null;
};

// Why: employeeCode is create-only / server-owned after create; do not PATCH it.
export type StaffUpdatePayload = Omit<
  StaffCreatePayload,
  "phoneNumber" | "email" | "roleId" | "roleName" | "employeeCode"
>;

export async function listStaff(params: PaginatedListParams) {
  const response = await apiClient.get("/staff", { params });
  return unwrapData<{ staff: StaffMember[]; pagination: PaginationMeta }>(
    response.data,
  );
}

export async function getStaff(id: string) {
  const response = await apiClient.get(`/staff/${id}`);
  return unwrapData<{ staff: StaffMember }>(response.data).staff;
}

export async function createStaff(payload: StaffCreatePayload) {
  const response = await apiClient.post("/staff", payload);
  return unwrapData<{ staff: StaffMember }>(response.data).staff;
}

export async function updateStaff(id: string, payload: Partial<StaffUpdatePayload>) {
  const response = await apiClient.patch(`/staff/${id}`, payload);
  return unwrapData<{ staff: StaffMember }>(response.data).staff;
}

export async function deleteStaff(id: string) {
  await apiClient.delete(`/staff/${id}`);
}

export async function validateStaffImport(rows: StaffImportRow[]) {
  const response = await apiClient.post("/staff/import/validate", {
    rows: prepareStaffImportRows(rows),
  });
  return unwrapData<StaffImportValidateResponse>(response.data);
}

export async function importStaff(rows: StaffImportRow[]) {
  const response = await apiClient.post("/staff/import", {
    rows: prepareStaffImportRows(rows),
  });
  return unwrapData<StaffImportCommitResponse>(response.data);
}
