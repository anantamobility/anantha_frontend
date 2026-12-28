import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/shared/context/authContext";
import {
  getDepositLedger,
  getRental,
  getRentalDeposit,
  getRentalDue,
  listRentalCollections,
  listRentals,
} from "../api/rentals.api";

export const rentalKeys = {
  all: ["rentals"] as const,
  list: (page: number, limit: number, search: string) =>
    [...rentalKeys.all, "list", page, limit, search] as const,
  detail: (id: string) => [...rentalKeys.all, "detail", id] as const,
  dues: (id: string) => [...rentalKeys.all, "dues", id] as const,
  collections: (id: string) => [...rentalKeys.all, "collections", id] as const,
  deposit: (rentalId: string) =>
    [...rentalKeys.all, "deposit", rentalId] as const,
  depositLedger: (depositId: string) =>
    [...rentalKeys.all, "deposit-ledger", depositId] as const,
};

export function useRentalsListQuery(page: number, limit: number, search: string) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: rentalKeys.list(page, limit, search),
    queryFn: () => listRentals({ page, limit, search: search || undefined }),
    enabled: !!accessToken,
    placeholderData: (prev) => prev,
  });
}

export function useRentalDetailQuery(id: string | null) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: rentalKeys.detail(id ?? ""),
    queryFn: () => getRental(id!),
    enabled: !!accessToken && !!id,
  });
}

export function useRentalDuesQuery(id: string | null) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: rentalKeys.dues(id ?? ""),
    queryFn: () => getRentalDue(id!),
    enabled: !!accessToken && !!id,
  });
}

export function useRentalCollectionsQuery(id: string | null) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: rentalKeys.collections(id ?? ""),
    queryFn: () => listRentalCollections(id!, { page: 1, limit: 50 }),
    enabled: !!accessToken && !!id,
  });
}

export function useRentalDepositQuery(rentalId: string | null) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: rentalKeys.deposit(rentalId ?? ""),
    queryFn: () => getRentalDeposit(rentalId!),
    enabled: !!accessToken && !!rentalId,
    retry: false,
  });
}

export function useDepositLedgerQuery(depositId: string | null) {
  const { accessToken } = useAuth();
  return useQuery({
    queryKey: rentalKeys.depositLedger(depositId ?? ""),
    queryFn: () => getDepositLedger(depositId!, { page: 1, limit: 50 }),
    enabled: !!accessToken && !!depositId,
  });
}
