import { useState } from "react";
import type { Client, Collection } from "@/features/shared/entities";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import { getClient, listClientCollections } from "../api/clients.api";

export function useClientDetail() {
  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<Client | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailCollections, setDetailCollections] = useState<Collection[]>([]);
  const [financeLoading, setFinanceLoading] = useState(false);

  const loadClientFinance = async (clientId: string) => {
    setFinanceLoading(true);
    try {
      const collectionsResult = await listClientCollections(clientId, {
        page: 1,
        limit: 50,
      });
      setDetailCollections(collectionsResult.collections);
    } catch (error) {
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
    setDetailCollections([]);
  };

  return {
    detailOpen,
    detail,
    setDetail,
    detailLoading,
    detailCollections,
    financeLoading,
    openDetail,
    reloadDetail,
    closeDetail,
  };
}
