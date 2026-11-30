import { useState } from "react";
import type { Client, Collection, RentalDue } from "@/features/shared/entities";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import {
  getClient,
  listClientCollections,
  listClientDues,
} from "../api/clients.api";

export function useClientDetail() {
  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<Client | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailDues, setDetailDues] = useState<RentalDue[]>([]);
  const [detailCollections, setDetailCollections] = useState<Collection[]>([]);
  const [financeLoading, setFinanceLoading] = useState(false);

  const loadClientFinance = async (clientId: string) => {
    setFinanceLoading(true);
    try {
      const [duesResult, collectionsResult] = await Promise.all([
        listClientDues(clientId, { page: 1, limit: 50 }),
        listClientCollections(clientId, { page: 1, limit: 50 }),
      ]);
      setDetailDues(duesResult.dues);
      setDetailCollections(collectionsResult.collections);
    } catch (error) {
      setDetailDues([]);
      setDetailCollections([]);
      notifyError(getErrorMessage(error, "Failed to load client finance"));
    } finally {
      setFinanceLoading(false);
    }
  };

  const reloadDetail = async (clientId: string) => {
    const next = await getClient(clientId);
    setDetail(next);
    await loadClientFinance(clientId);
    return next;
  };

  const openDetail = async (clientId: string) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetail(null);
    setDetailDues([]);
    setDetailCollections([]);
    try {
      await reloadDetail(clientId);
    } catch (error) {
      notifyError(getErrorMessage(error, "Failed to load client"));
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setDetail(null);
    setDetailDues([]);
    setDetailCollections([]);
  };

  return {
    detailOpen,
    detail,
    setDetail,
    detailLoading,
    detailDues,
    detailCollections,
    financeLoading,
    openDetail,
    reloadDetail,
    closeDetail,
  };
}