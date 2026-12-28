export const REPORT_TYPES = [
  { id: "collections", label: "Collections", path: "collections" },
  { id: "hubs", label: "Hubs", path: "hubs" },
  { id: "b2c", label: "B2C rentals", path: "b2c" },
  { id: "b2b", label: "B2B rentals", path: "b2b" },
  { id: "riders", label: "Riders", path: "riders" },
  { id: "vehicles", label: "Vehicles", path: "vehicles" },
  { id: "services", label: "Services", path: "services" },
  { id: "spares", label: "Spares", path: "spares" },
  { id: "inventory", label: "Inventory", path: "inventory" },
  { id: "staff", label: "Staff", path: "staff" },
] as const;

export type ReportTypeId = (typeof REPORT_TYPES)[number]["id"];

export type ReportFilterKey =
  | "status"
  | "payerType"
  | "paymentMethod"
  | "rentalType"
  | "isActive"
  | "belowMinimum"
  | "serviceType"
  | "responsibleParty"
  | "hubId"
  | "clientId"
  | "riderId";

export const REPORT_FILTER_FIELDS: Record<ReportTypeId, ReportFilterKey[]> = {
  collections: ["payerType", "paymentMethod", "hubId", "clientId", "riderId"],
  hubs: ["isActive"],
  b2c: ["status", "hubId", "clientId", "riderId"],
  b2b: ["status", "hubId", "clientId", "riderId"],
  riders: ["status", "rentalType", "hubId", "clientId"],
  vehicles: ["status", "isActive", "hubId"],
  services: ["status", "serviceType", "responsibleParty", "hubId"],
  spares: ["isActive", "belowMinimum", "hubId"],
  inventory: ["belowMinimum", "hubId"],
  staff: ["status", "hubId"],
};

export const EMPTY_REPORT_FILTERS: Record<ReportFilterKey, string> = {
  status: "",
  payerType: "",
  paymentMethod: "",
  rentalType: "",
  isActive: "",
  belowMinimum: "",
  serviceType: "",
  responsibleParty: "",
  hubId: "",
  clientId: "",
  riderId: "",
};

export const STATUS_OPTIONS: Partial<Record<ReportTypeId, string[]>> = {
  b2c: ["ACTIVE", "COMPLETED", "TERMINATED", "CANCELLED"],
  b2b: ["ACTIVE", "COMPLETED", "TERMINATED", "CANCELLED"],
  riders: ["ONBOARDING", "ACTIVE", "SUSPENDED", "INACTIVE", "TERMINATED"],
  vehicles: ["IDLE", "DEPLOYED", "IN_SERVICE", "DAMAGED"],
  services: [
    "REPORTED",
    "APPROVED",
    "IN_PROGRESS",
    "AWAITING_PARTS",
    "COMPLETED",
    "CLOSED",
    "CANCELLED",
  ],
  staff: ["ACTIVE", "INACTIVE", "SUSPENDED"],
};

export const PAYMENT_METHODS = [
  "CASH",
  "UPI",
  "CARD",
  "BANK_TRANSFER",
  "CHEQUE",
  "OTHER",
] as const;

export const SERVICE_TYPES = [
  "TECHNICAL",
  "PREVENTIVE",
  "ACCIDENT",
  "RIDER_DAMAGE",
  "OTHER",
] as const;

export const RESPONSIBLE_PARTIES = [
  "AML",
  "RIDER",
  "CLIENT",
  "THIRD_PARTY",
  "INSURANCE",
  "UNKNOWN",
] as const;

const MONEY_KEY =
  /amount|rate|cost|value|deposit|due|collected|outstanding|price/i;
const DATE_KEY =
  /At$|Date$|date$|createdAt|updatedAt|onboardedAt|^downtime(Start|End)$/;

export function isMoneyColumnKey(key: string) {
  return !key.endsWith("Count") && MONEY_KEY.test(key);
}

export function isDateColumnKey(key: string) {
  return DATE_KEY.test(key);
}
