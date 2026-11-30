export const EMPTY_CLIENT = {
  clientCode: "",
  name: "",
  companyName: "",
  contactPerson: "",
  email: "",
  phoneNumber: "",
  isActive: true,
};

export const EMPTY_CONTRACT = {
  contractNumber: "",
  hubId: "",
  riderManagement: "CLIENT_MANAGED" as "CLIENT_MANAGED" | "AML_MANAGED",
  startDate: "",
  endDate: "",
  vehicleCount: "1",
  vehicleModels: "",
  dailyRate: "",
  securityDeposit: "",
  billingFrequency: "MONTHLY" as "WEEKLY" | "FORTNIGHTLY" | "MONTHLY",
  minBillingDays: "",
  graceDays: "",
  paymentTermsDays: "",
  replacementRules: "",
  downtimeRules: "",
  damageRecoveryRules: "",
  notes: "",
};

export type ClientFormState = typeof EMPTY_CLIENT;
export type ContractFormState = typeof EMPTY_CONTRACT;

export function moneyToInput(value: string | number | null | undefined): string {
  if (value == null || value === "") return "";
  return String(value);
}