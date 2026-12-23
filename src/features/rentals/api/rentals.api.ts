import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { PaginatedListParams, PaginationMeta } from "@/features/shared/api/types";
import type {
  Collection,
  Deposit,
  Rental,
  RentalDue,
  RentalDuePeriod,
} from "@/features/shared/entities";

export type RentalDepositPayload = {
  amount: string;
  paymentMethod?:
    | "CASH"
    | "UPI"
    | "CARD"
    | "BANK_TRANSFER"
    | "CHEQUE"
    | "OTHER";
  payerType?: "RIDER" | "CLIENT";
  reference?: string | null;
};

export type CreateRentalPayload = {
  rentalType: "B2C" | "B2B";
  b2cMode?: "AML_RIDER" | "INDIVIDUAL_RIDER" | null;
  b2bRiderMgmt?: "CLIENT_MANAGED" | "AML_MANAGED" | null;
  clientId?: string | null;
  riderId: string;
  hubId: string;
  rateCardId: string;
  startDate: string;
  notes?: string | null;
  deposit: RentalDepositPayload;
};

export type RentalDepositShortfallPayload = CreateRentalPayload & {
  reason?: string;
};

export type CloseRentalPayload = {
  notes?: string;
};

export type RentalDueWaiverPayload = {
  periodStart: string;
  days: number;
  reason?: string | null;
};

export type CreateCollectionPayload = {
  rentalDueId: string;
  amount: string;
  paymentMethod:
    | "CASH"
    | "UPI"
    | "CARD"
    | "BANK_TRANSFER"
    | "CHEQUE"
    | "OTHER";
  referenceNumber?: string | null;
  receivedAt?: string;
  notes?: string | null;
};

export type ReceiveDepositPayload = {
  amount: string;
  paymentMethod:
    | "CASH"
    | "UPI"
    | "CARD"
    | "BANK_TRANSFER"
    | "CHEQUE"
    | "OTHER";
  payerType?: "RIDER" | "CLIENT";
  reference?: string | null;
  reason?: string | null;
  receivedAt?: string;
};

export type RefundDepositPayload = {
  amount: string;
  reference?: string | null;
  reason?: string | null;
  deduction?: { amount: string; reason: string } | null;
};

export type RentalDepositView = {
  deposit: Deposit;
  balance: string | number;
  refundable: string | number;
  nonRefundable: string | number;
  totalCredits: string | number;
  totalDebits: string | number;
};

type DepositApiPayload = {
  deposit: Deposit;
  balance: string | number;
  refundable?: string | number;
  nonRefundable?: string | number;
  refundableBalance?: string | number;
  totalCredits: string | number;
  totalDebits: string | number;
};

type DepositLedgerApiPayload = {
  depositId: string;
  balance: string | number;
  refundable?: string | number;
  nonRefundable?: string | number;
  refundableBalance?: string | number;
  totalCredits: string | number;
  totalDebits: string | number;
  transactions: DepositLedgerTransaction[];
  pagination: PaginationMeta;
};

function heldSplit(
  balance: string | number,
  refundable: string | number,
  nonRefundable?: string | number,
) {
  if (nonRefundable != null && nonRefundable !== "") return nonRefundable;
  const held = Number(balance);
  const canRefund = Number(refundable);
  if (!Number.isFinite(held) || !Number.isFinite(canRefund)) return 0;
  return Math.max(0, held - canRefund);
}

function normalizeDepositView(raw: DepositApiPayload): RentalDepositView {
  const refundable = raw.refundable ?? raw.refundableBalance ?? 0;
  return {
    deposit: raw.deposit,
    balance: raw.balance,
    refundable,
    nonRefundable: heldSplit(raw.balance, refundable, raw.nonRefundable),
    totalCredits: raw.totalCredits,
    totalDebits: raw.totalDebits,
  };
}

export type RentalDueView = {
  rentalDue: RentalDue | null;
  periods: RentalDuePeriod[];
};

export type GenerateRentalDuesResult = RentalDueView & {
  rentalId?: string;
  rentalNumber?: string;
  collectionPeriod?: string;
  periodsProcessed?: number;
  generated?: number;
};

function idempotencyHeaders() {
  return {
    "Idempotency-Key":
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  };
}

export async function listRentals(
  params: PaginatedListParams & { riderId?: string },
) {
  const response = await apiClient.get("/rentals", { params });
  return unwrapData<{ rentals: Rental[]; pagination: PaginationMeta }>(
    response.data,
  );
}

export async function getRental(id: string) {
  const response = await apiClient.get(`/rentals/${id}`);
  return unwrapData<{ rental: Rental }>(response.data).rental;
}

export async function createRental(payload: CreateRentalPayload) {
  const response = await apiClient.post("/rentals", payload);
  return unwrapData<{ rental: Rental }>(response.data).rental;
}

export async function createRentalDepositShortfall(
  payload: RentalDepositShortfallPayload,
) {
  const response = await apiClient.post(
    "/approvals/rental-deposit-shortfall",
    payload,
  );
  return unwrapData<{ approval: { id: string; status: string } }>(response.data)
    .approval;
}

export async function closeRental(id: string, payload: CloseRentalPayload = {}) {
  const response = await apiClient.patch(`/rentals/${id}/close`, payload);
  return unwrapData<{ rental: Rental }>(response.data);
}

export async function getRentalDue(id: string) {
  const response = await apiClient.get(`/rentals/${id}/dues`);
  return unwrapData<RentalDueView>(response.data);
}

export async function generateRentalDues(id: string) {
  const response = await apiClient.post(`/rentals/${id}/dues/generate`, {});
  return unwrapData<GenerateRentalDuesResult>(response.data);
}

export async function setRentalDueWaiver(
  id: string,
  payload: RentalDueWaiverPayload,
) {
  const response = await apiClient.post(`/rentals/${id}/dues/waiver`, payload);
  return unwrapData<RentalDueView>(response.data);
}

export async function listRentalCollections(
  id: string,
  params: PaginatedListParams = {},
) {
  const response = await apiClient.get("/collections", {
    params: { ...params, rentalId: id },
  });
  return unwrapData<{ collections: Collection[]; pagination: PaginationMeta }>(
    response.data,
  );
}

export async function createCollection(payload: CreateCollectionPayload) {
  const response = await apiClient.post("/collections", payload);
  return unwrapData<{ collection: Collection }>(response.data).collection;
}

export async function getRentalDeposit(id: string) {
  const response = await apiClient.get(`/rentals/${id}/deposit`);
  return normalizeDepositView(unwrapData<DepositApiPayload>(response.data));
}

export async function receiveRentalDeposit(
  id: string,
  payload: ReceiveDepositPayload,
) {
  const response = await apiClient.post(`/rentals/${id}/deposit/receive`, payload, {
    headers: idempotencyHeaders(),
  });
  return unwrapData<unknown>(response.data);
}

export async function refundRentalDeposit(
  id: string,
  payload: RefundDepositPayload,
) {
  const response = await apiClient.post(`/rentals/${id}/deposit/refund`, payload, {
    headers: idempotencyHeaders(),
  });
  return unwrapData<unknown>(response.data);
}

export async function getRiderDeposit(riderId: string) {
  const response = await apiClient.get(`/riders/${riderId}/deposit`);
  return normalizeDepositView(unwrapData<DepositApiPayload>(response.data));
}

export async function receiveRiderDeposit(
  riderId: string,
  payload: ReceiveDepositPayload,
) {
  const response = await apiClient.post(
    `/riders/${riderId}/deposit/receive`,
    payload,
    { headers: idempotencyHeaders() },
  );
  return unwrapData<unknown>(response.data);
}

export async function refundRiderDeposit(
  riderId: string,
  payload: RefundDepositPayload,
) {
  const response = await apiClient.post(
    `/riders/${riderId}/deposit/refund`,
    payload,
    { headers: idempotencyHeaders() },
  );
  return unwrapData<unknown>(response.data);
}

export type DepositLedgerTransaction = {
  id: string;
  type: string;
  direction: string;
  amount: string | number;
  reference?: string | null;
  reason?: string | null;
  createdAt?: string;
};

export async function getDepositLedger(
  depositId: string,
  params: PaginatedListParams = {},
) {
  const response = await apiClient.get(`/deposits/${depositId}/ledger`, {
    params,
  });
  const raw = unwrapData<DepositLedgerApiPayload>(response.data);
  const refundable = raw.refundable ?? raw.refundableBalance ?? 0;
  return {
    depositId: raw.depositId,
    balance: raw.balance,
    refundable,
    nonRefundable: heldSplit(raw.balance, refundable, raw.nonRefundable),
    totalCredits: raw.totalCredits,
    totalDebits: raw.totalDebits,
    transactions: raw.transactions,
    pagination: raw.pagination,
  };
}
