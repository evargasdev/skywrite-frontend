"use client";

import { useEffect, useState } from "react";
import { requestInternalApi } from "@/lib/api/internal";
import type { PaginatedResponse, StaffPlayer } from "@/components/staff/types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

function playerLabel(player: StaffPlayer) {
  return `${player.name} · ${player.user.email}`;
}

export function usePlayerSearch(
  value: StaffPlayer | null,
  onChange: (player: StaffPlayer | null) => void,
) {
  const [inputQuery, setInputQuery] = useState(value ? playerLabel(value) : "");
  const query = value ? playerLabel(value) : inputQuery;
  const [results, setResults] = useState<StaffPlayer[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (value) return;
    if (query.trim().length < 2) return;

    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      const params = new URLSearchParams({
        search: query.trim(),
        offset: String(offset),
        limit: String(pageSize),
      });
      requestInternalApi<PaginatedResponse<StaffPlayer>>(
        `/profiles?${params}`,
      )
        .then(({ data }) => {
          if (active) {
            setResults(data.data);
            setTotal(data.total);
          }
        })
        .catch((requestError: unknown) => {
          if (active) {
            setError(requestError instanceof Error ? requestError.message : "No se pudo buscar al jugador.");
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [offset, onChange, pageSize, query, value]);

  function changeQuery(nextQuery: string) {
    onChange(null);
    setError(null);
    setResults([]);
    setTotal(0);
    setOffset(0);
    setIsLoading(nextQuery.trim().length >= 2);
    setInputQuery(nextQuery);
  }

  function selectPlayer(player: StaffPlayer) {
    onChange(player);
    setResults([]);
    setError(null);
  }

  function changePage(page: number) {
    setIsLoading(true);
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setIsLoading(true);
    setOffset(0);
    setPageSize(size);
  }

  function clearSelection() {
    onChange(null);
    setError(null);
    setResults([]);
    setInputQuery("");
  }

  return {
    query,
    results,
    total,
    offset,
    pageSize,
    isLoading,
    error,
    changeQuery,
    changePage,
    changePageSize,
    selectPlayer,
    clearSelection,
  };
}
