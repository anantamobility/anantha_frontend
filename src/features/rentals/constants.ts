export const EMPTY_CREATE = {
  rentalType: "B2C" as "B2C" | "B2B",
  b2cMode: "AML_RIDER" as "AML_RIDER" | "INDIVIDUAL_RIDER",
  b2bRiderMgmt: "CLIENT_MANAGED" as "CLIENT_MANAGED" | "AML_MANAGED",
  clientId: "",
  riderId: "",
  hubId: "",
  startDate: new Date().toISOString().slice(0, 10),
  collectionPeriod: "MONTHLY" as "WEEKLY" | "FORTNIGHTLY" | "MONTHLY",
  securityDepositAmount: "0",
  dailyRate: "",
  weeklyRate: "",
  fortnightlyRate: "",
  monthlyRate: "",
  notes: "",
};

export type RentalCreateFormState = typeof EMPTY_CREATE;

export const INITIAL_DEPOSIT_FORM = {
  mode: "receive" as "receive" | "refund",
  amount: "",
  paymentMethod: "CASH" as
    | "CASH"
    | "UPI"
    | "CARD"
    | "BANK_TRANSFER"
    | "CHEQUE"
    | "OTHER",
  reference: "",
  reason: "",
  deductionAmount: "",
  deductionReason: "",
};

export type DepositFormState = typeof INITIAL_DEPOSIT_FORM;

export const INITIAL_DEPLOY_OUT_FORM = {
  vehicleId: "",
  outHubId: "",
  reason: "",
  startDate: "",
  startOdometer: "",
};

export type DeployOutFormState = typeof INITIAL_DEPLOY_OUT_FORM;

export const INITIAL_DEPLOY_IN_FORM = {
  inHubId: "",
  endOdometer: "",
  vehicleReturnStatus: "IDLE" as
    | "IDLE"
    | "IN_SERVICE"
    | "UNDER_REPAIR"
    | "OUT_OF_SERVICE",
};

export type DeployInFormState = typeof INITIAL_DEPLOY_IN_FORM;

export const INITIAL_COLLECTION_FORM = {
  amount: "",
  paymentMethod: "CASH" as
    | "CASH"
    | "UPI"
    | "CARD"
    | "BANK_TRANSFER"
    | "CHEQUE"
    | "OTHER",
  referenceNumber: "",
  notes: "",
};

export type CollectionFormState = typeof INITIAL_COLLECTION_FORM;