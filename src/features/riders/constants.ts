import { EMPTY_ADDRESS } from "@/features/shared/utils/formValues";
import type { RiderStatusPayload } from "./api/riders.api";

export const RIDER_STATUSES: RiderStatusPayload["status"][] = [
  "ONBOARDING",
  "ACTIVE",
  "SUSPENDED",
  "INACTIVE",
  "TERMINATED",
];

export const DOCUMENT_TYPES = [
  "ID_PROOF",
  "ADDRESS_PROOF",
  "DRIVING_LICENSE",
  "VEHICLE_PERMIT",
  "INSURANCE",
  "REGISTRATION",
  "CONTRACT",
  "PVC",
  "BGV",
  "OTHER",
] as const;

export const EMPTY_RIDER_FORM = {
  fullName: "",
  riderCode: "",
  phoneNumber: "",
  email: "",
  dateOfBirth: "",
  gender: "" as "" | "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY",
  emergencyContactName: "",
  emergencyContactPhone: "",
  aadharNumber: "",
  panNumber: "",
  licenseNumber: "",
  medicalReportExpiryDate: "",
  agreementDate: "",
  policeVerificationValidUpto: "",
  backgroundVerificationExpiryDate: "",
  dateOfLastWorkingDay: "",
  bankName: "",
  branch: "",
  securityDepositAmount: "",
  rentalType: "B2C" as "B2C" | "B2B",
  b2cMode: "AML_RIDER" as "AML_RIDER" | "INDIVIDUAL_RIDER",
  b2bRiderMgmt: "CLIENT_MANAGED" as "CLIENT_MANAGED" | "AML_MANAGED",
  clientId: "",
  hubId: "",
  address: { ...EMPTY_ADDRESS },
};

export type RiderFormState = typeof EMPTY_RIDER_FORM;

export const INITIAL_RIDER_STATUS_FORM = {
  status: "ACTIVE" as RiderStatusPayload["status"],
  reason: "",
};

export type RiderStatusFormState = typeof INITIAL_RIDER_STATUS_FORM;

export const EMPTY_RIDER_DOC_FORM = {
  documentType: "ID_PROOF",
  title: "",
  issueDate: "",
  expiryDate: "",
  notes: "",
  file: null as File | null,
};

export type RiderDocFormState = typeof EMPTY_RIDER_DOC_FORM;