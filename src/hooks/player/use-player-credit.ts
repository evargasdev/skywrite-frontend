"use client";

import { useEffect, useState } from "react";
import { requestInternalApi } from "@/lib/api/internal";
import type {
  CreditTransaction,
  PaginatedResponse,
  PlayerProfile,
} from "@/components/player/api-types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

export function usePlayerCredit() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    requestInternalApi<PlayerProfile>("/profiles/me")
      .then(({ data }) => {
        if (active) setProfile(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "No se pudo cargar el crédito.",
          );
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    const params = new URLSearchParams({
      offset: String(offset),
      limit: String(pageSize),
    });
    requestInternalApi<PaginatedResponse<CreditTransaction>>(
      `/profiles/${profile.id}/credit/history?${params}`,
    )
      .then(({ data }) => {
        if (!active) return;
        setTransactions(data.data);
        setTotal(data.total);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "No se pudo cargar el historial de crédito.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [offset, pageSize, profile]);

  function changePage(page: number) {
    setIsLoading(true);
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setIsLoading(true);
    setOffset(0);
    setPageSize(size);
  }

  return {
    profile,
    transactions,
    total,
    offset,
    pageSize,
    isLoading,
    error,
    changePage,
    changePageSize,
  };
}
