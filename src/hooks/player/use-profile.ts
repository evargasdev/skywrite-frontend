"use client";

import { useEffect, useState } from "react";
import { requestInternalApi } from "@/lib/api/internal";
import type {
  PaginatedResponse,
  PlayerBadge,
  PlayerProfile,
  StampTransaction,
} from "@/components/player/api-types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

export function useProfile() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [stampHistory, setStampHistory] = useState<StampTransaction[]>([]);
  const [stampHistoryTotal, setStampHistoryTotal] = useState(0);
  const [stampHistoryOffset, setStampHistoryOffset] = useState(0);
  const [stampHistoryPageSize, setStampHistoryPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [badges, setBadges] = useState<PlayerBadge[]>([]);
  const [badgesTotal, setBadgesTotal] = useState(0);
  const [badgesOffset, setBadgesOffset] = useState(0);
  const [badgesPageSize, setBadgesPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    requestInternalApi<PlayerProfile>("/profiles/me")
      .then(({ data }) => {
        if (!active) return;
        setProfile(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudo cargar el perfil.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(stampHistoryOffset),
      limit: String(stampHistoryPageSize),
    });
    requestInternalApi<PaginatedResponse<StampTransaction>>(`/loyalty/stamps/me?${params}`)
      .then(({ data }) => {
        if (!active) return;
        setStampHistory(data.data);
        setStampHistoryTotal(data.total);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudo cargar el perfil.");
        }
      });
    return () => {
      active = false;
    };
  }, [stampHistoryOffset, stampHistoryPageSize]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(badgesOffset),
      limit: String(badgesPageSize),
    });
    requestInternalApi<PaginatedResponse<PlayerBadge>>(`/loyalty/profiles/me/badges?${params}`)
      .then(({ data }) => {
        if (!active) return;
        setBadges(data.data);
        setBadgesTotal(data.total);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudo cargar el perfil.");
        }
      });
    return () => {
      active = false;
    };
  }, [badgesOffset, badgesPageSize]);

  function changeStampHistoryPage(page: number) {
    setError(null);
    setStampHistoryOffset(page * stampHistoryPageSize);
  }

  function changeBadgesPage(page: number) {
    setError(null);
    setBadgesOffset(page * badgesPageSize);
  }

  function changeStampHistoryPageSize(size: number) {
    setStampHistoryOffset(0);
    setStampHistoryPageSize(size);
  }

  function changeBadgesPageSize(size: number) {
    setBadgesOffset(0);
    setBadgesPageSize(size);
  }

  return {
    profile,
    stampHistory,
    stampHistoryTotal,
    stampHistoryOffset,
    stampHistoryPageSize,
    badges,
    badgesTotal,
    badgesOffset,
    badgesPageSize,
    changeStampHistoryPage,
    changeStampHistoryPageSize,
    changeBadgesPage,
    changeBadgesPageSize,
    error,
  };
}
