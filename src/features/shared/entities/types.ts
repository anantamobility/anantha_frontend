import type { AddressForm } from "@/features/shared/utils/formValues";

export type Hub = {
  id: string;
  name: string;
  hubCode: string;
  city: string;
  state: string;
  address?: AddressForm | Record<string, unknown> | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  isActive: boolean;
  createdAt?: string;
};

export type BatteryType = "SINGLE_BATTERY" | "DOUBLE_BATTERY";

export type VehicleActiveBattery = {
  id: string;
  slot: number;
  startDate: string;
  battery: {
    id: string;
    batteryNumber: string;
    modelNumber?: string | null;
    brand?: string | null;
    isActive?: boolean;
  };
};

export type VehicleHubRef = {
  id: string;
  name: string;
  hubCode: string;
  isActive?: boolean;
};

export type Vehicle = {
  id: string;
  registrationNumber: string;
  assignedHubId?: string | null;
  assignedHub?: VehicleHubRef | null;
  baseLocationId?: string | null;
  baseLocation?: VehicleHubRef | null;
  make?: string | null;
  model?: string | null;
  year?: number | null;
  color?: string | null;
  vin?: string | null;
  acquiredAt?: string | null;
  status: string;
  statusChangedAt?: string | null;
  isActive: boolean;
  batteryType?: BatteryType | string | null;
  batteryCapacity?: string | null;
  nominalRange?: number | null;
  chargingOptions?: string | null;
  chargerProvided?: boolean | null;
  activeBatteries?: VehicleActiveBattery[];
  registrationType?: string | null;
  ownershipType?: string | null;
  dateOfPurchase?: string | null;
  dateOfDelivery?: string | null;
  dateOfRegistration?: string | null;
  dateOfOperation?: string | null;
  warrantyStartDate?: string | null;
  warrantyEndDate?: string | null;
  telematicsExpiryDate?: string | null;
  loanProvider?: string | null;
  emiAmount?: string | number | null;
  tenurePeriod?: number | null;
  emiDueDate?: string | null;
  insurancePolicyNumber?: string | null;
  insuranceProvider?: string | null;
  insurancePolicyType?: string | null;
  insuranceValidFrom?: string | null;
  insuranceValidTo?: string | null;
  insurancePremiumAmount?: string | number | null;
  insuranceStatus?: string | null;
  insuranceThirdParty?: string | null;
};

export type RiderUser = {
  id: string;
  email?: string | null;
  phoneNumber: string;
  status?: "ONBOARDING" | "ACTIVE" | "SUSPENDED" | string;
  role?: { id: string; name: string } | null;
};

export type Rider = {
  id: string;
  userId?: string;
  fullName: string;
  phoneNumber?: string | null;
  email?: string | null;
  riderCode?: string | null;
  status: string;
  statusChangedAt?: string | null;
  rentalType: string;
  b2cMode?: string | null;
  b2bRiderMgmt?: string | null;
  clientId?: string | null;
  hubId?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: AddressForm | Record<string, unknown> | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  aadharNumber?: string | null;
  panNumber?: string | null;
  licenseNumber?: string | null;
  medicalReportExpiryDate?: string | null;
  agreementDate?: string | null;
  policeVerificationValidUpto?: string | null;
  backgroundVerificationExpiryDate?: string | null;
  dateOfLastWorkingDay?: string | null;
  bankName?: string | null;
  branch?: string | null;
  bankIfsc?: string | null;
  securityDepositAmount?: string | number | null;
  user?: RiderUser | null;
  createdAt?: string;
};

export type CollectionPeriod = "WEEKLY" | "FIFTEEN_DAYS" | "MONTHLY";

export type RateCard = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  rentalType?: string | null;
  collectionPeriod?: CollectionPeriod | string;
  dailyRate: string | number;
  weeklyRate?: string | number | null;
  monthlyRate?: string | number | null;
  batteryType?: BatteryType | string | null;
  terms?: unknown;
  isActive: boolean;
};

export type ClientContract = {
  id: string;
  contractNumber: string;
  clientId: string;
  hubId?: string | null;
  riderManagement: "CLIENT_MANAGED" | "AML_MANAGED" | string;
  startDate: string;
  endDate?: string | null;
  vehicleCount: number;
  vehicleModels: string[];
  dailyRate: string | number;
  securityDeposit?: string | number | null;
  billingFrequency: "WEEKLY" | "MONTHLY" | string;
  minBillingDays?: number | null;
  graceDays?: number | null;
  paymentTermsDays?: number | null;
  replacementRules?: string | null;
  downtimeRules?: string | null;
  damageRecoveryRules?: string | null;
  taxDetails?: unknown;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Client = {
  id: string;
  clientCode?: string | null;
  name: string;
  companyName?: string | null;
  contactPerson?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  isActive: boolean;
  contracts?: ClientContract[];
  createdAt?: string;
  updatedAt?: string;
};

export type Rental = {
  id: string;
  rentalNumber?: string;
  rentalType: "B2C" | "B2B";
  b2cMode?: string | null;
  b2bRiderMgmt?: string | null;
  status: string;
  clientId: string | null;
  riderId?: string | null;
  hubId: string;
  startDate: string;
  endDate?: string | null;
  activatedAt?: string | null;
  closedAt?: string | null;
  collectionPeriod: string;
  securityDepositRequired?: string | number | null;
  notes?: string | null;
  client?: { id: string; name: string; clientCode?: string | null } | null;
  rider?: { id: string; fullName: string; riderCode?: string | null } | null;
  hub?: { id: string; name: string; hubCode?: string } | null;
  assignments?: Array<{
    id: string;
    vehicleId: string;
    status: string;
    vehicle?: { id: string; registrationNumber: string } | null;
  }>;
  createdAt?: string;
};

/** One due row per rental (backend RentalDue). */
export type RentalDue = {
  id: string;
  rentalId: string;
  status: string;
  oldestUnpaidPeriodEnd: string;
  billedThrough?: string;
  amountDue?: string | number;
  amountCollected?: string | number;
  outstandingAmount?: string | number;
  waiverAmount?: string | number;
};

/** Per-period breakdown rebuilt by the dues service. */
export type RentalDuePeriod = {
  periodStart: string;
  periodEnd: string;
  grossAmount?: string | number;
  waiverDays?: number;
  waiverAmount?: string | number;
  amount?: string | number;
  paid?: string | number;
  outstanding?: string | number;
  status?: string;
};

export type Collection = {
  id: string;
  rentalDueId?: string | null;
  clientId?: string | null;
  riderId?: string | null;
  purpose?: string;
  amount: string | number;
  paymentMethod: string;
  referenceNumber?: string | null;
  receivedAt?: string;
  notes?: string | null;
  rentalDue?: {
    id: string;
    rentalId?: string;
    billedThrough?: string;
    oldestUnpaidPeriodEnd?: string;
  } | null;
  createdAt?: string;
};

export type DepositStatus =
  | "PENDING"
  | "PARTIALLY_RECEIVED"
  | "RECEIVED"
  | "PARTIALLY_REFUNDED"
  | "REFUNDED";

export type Deposit = {
  id: string;
  rentalId?: string;
  amountRequired?: string | number;
  nonRefundableAmount?: string | number;
  refundableAmount?: string | number;
  status?: DepositStatus | string;
  dueDate?: string | null;
  notes?: string | null;
};

export type LedgerEntry = {
  id: string;
  riderId?: string | null;
  rentalId?: string | null;
  entryType?: string;
  direction?: string;
  amount: string | number;
  occurredAt?: string;
  description?: string | null;
  rider?: { id: string; riderCode?: string | null; fullName: string } | null;
  rental?: { id: string; rentalNumber?: string; status?: string } | null;
  createdAt?: string;
};
