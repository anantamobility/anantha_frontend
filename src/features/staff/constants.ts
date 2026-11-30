import { EMPTY_ADDRESS } from "@/features/shared/utils/formValues";

export const EMPTY_STAFF_FORM = {
  fullName: "",
  gender: "MALE" as "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY",
  dateOfBirth: "",
  phoneNumber: "",
  email: "",
  password: "",
  roleId: "",
  hubId: "",
  department: "",
  employeeCode: "",
  jobTitle: "",
  status: "ACTIVE" as "ACTIVE" | "INACTIVE" | "SUSPENDED",
  alternatePhone: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  bloodGroup: "",
  employmentType: "" as
    | ""
    | "INTERN"
    | "TRAINEE"
    | "FULL_TIME"
    | "PART_TIME"
    | "CONSULTANT",
  workMode: "" as "" | "REMOTE" | "ONSITE" | "HYBRID",
  educationalQualification: "",
  anniversary: "",
  dateOfJoining: "",
  probationEndDate: "",
  dateOfLastWorkingDay: "",
  dateOfRelieving: "",
  aadharNumber: "",
  panNumber: "",
  bankName: "",
  branch: "",
  bankAccountNumber: "",
  bankIfsc: "",
  bankHolderName: "",
  address: { ...EMPTY_ADDRESS },
};

export type StaffFormState = typeof EMPTY_STAFF_FORM;