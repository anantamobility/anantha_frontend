import { apiClient, unwrapData } from "@/features/shared/api/apiClient";
import type { PaginatedListParams, PaginationMeta } from "@/features/shared/api/types";
import type {
  BatteryType,
  CollectionPeriod,
  RateCard,
} from "@/features/shared/entities";

/**
 * Body keys accepted by backend createRateCardSchema / updateRateCardSchema (.strict()).
 * Unknown keys are stripped before the request.
 */
export type RateCardPayload = {
  name: string;
  code?: string;
  description?: string | null;
  rentalType?: "B2C" | "B2B" | null;
  collectionPeriod?: CollectionPeriod;
  dailyRate: string;
  weeklyRate?: string | null;
  monthlyRate?: string | null;
  batteryType: BatteryType;
  terms?: unknown;
  isActive?: boolean;
};

export type RateCardUpdatePayload = Partial<
  Omit<RateCardPayload, "code" | "isActive">
>;

const RATE_CARD_PAYLOAD_KEYS = [
  "name",
  "code",
  "description",
  "rentalType",
  "collectionPeriod",
  "dailyRate",
  "weeklyRate",
  "monthlyRate",
  "batteryType",
  "terms",
  "isActive",
] as const satisfies ReadonlyArray<keyof RateCardPayload>;

/** Keep only Zod-accepted keys so .strict() never sees removed fields. */
export function pickRateCardPayloadKeys(
  input: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of RATE_CARD_PAYLOAD_KEYS) {
    if (Object.prototype.hasOwnProperty.call(input, key) && input[key] !== undefined) {
      out[key] = input[key];
    }
  }
  return out;
}

export async function listRateCards(params: PaginatedListParams) {
  const response = await apiClient.get("/ratecards", { params });
  return unwrapData<{ rateCards: RateCard[]; pagination: PaginationMeta }>(
    response.data,
  );
}

export async function getRateCard(id: string) {
  const response = await apiClient.get(`/ratecards/${id}`);
  return unwrapData<{ rateCard: RateCard }>(response.data).rateCard;
}

export async function createRateCard(
  payload: RateCardPayload | Record<string, unknown>,
) {
  const body = pickRateCardPayloadKeys(payload as Record<string, unknown>);
  const response = await apiClient.post("/ratecards", body);
  return unwrapData<{ rateCard: RateCard }>(response.data).rateCard;
}

export async function updateRateCard(
  id: string,
  payload: RateCardUpdatePayload,
) {
  const body = pickRateCardPayloadKeys(payload);
  delete body.code;
  delete body.isActive;
  const response = await apiClient.patch(`/ratecards/${id}`, body);
  return unwrapData<{ rateCard: RateCard }>(response.data).rateCard;
}

export async function updateRateCardStatus(
  id: string,
  payload: { isActive: boolean; reason?: string },
) {
  const response = await apiClient.patch(`/ratecards/${id}/status`, payload);
  return unwrapData<{ rateCard: RateCard }>(response.data).rateCard;
}

export async function deleteRateCard(id: string) {
  await apiClient.delete(`/ratecards/${id}`);
}
