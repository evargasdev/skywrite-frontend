"use client";

import { useEffect, useMemo, useState } from "react";
import { requestInternalApi } from "@/lib/api/internal";
import type {
  Game,
  LeaderboardEntry,
  PaginatedResponse,
} from "@/components/player/api-types";

export const playerLeaderboardPageSize = 30;

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function usePlayerLeaderboard() {
  const [games, setGames] = useState<Game[]>([]);
  const [gameId, setGameId] = useState("");
  const [season, setSeason] = useState("");
  const [seasons, setSeasons] = useState<string[]>([]);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(playerLeaderboardPageSize);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [gamesError, setGamesError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    requestInternalApi<PaginatedResponse<Game>>("/games?limit=100")
      .then(({ data }) => {
        if (active) setGames(data.data);
      })
      .catch((requestError: unknown) => {
        if (active) setGamesError(getErrorMessage(requestError, "No se pudieron cargar los juegos."));
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const seasonParams = new URLSearchParams();
    if (gameId) seasonParams.set("gameId", gameId);
    const seasonPath = `/leaderboards/seasons${seasonParams.size ? `?${seasonParams}` : ""}`;
    requestInternalApi<string[]>(seasonPath)
      .then(({ data }) => {
        if (active) setSeasons(data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "No se pudo cargar la tabla de puntos."));
      });
    return () => {
      active = false;
    };
  }, [gameId]);

  useEffect(() => {
    let active = true;
    const rankingParams = new URLSearchParams({
      offset: String(offset),
      limit: String(pageSize),
    });
    if (gameId) rankingParams.set("gameId", gameId);
    if (season) rankingParams.set("season", season);

    requestInternalApi<PaginatedResponse<LeaderboardEntry>>(`/leaderboards?${rankingParams}`)
      .then(({ data }) => {
        if (!active) return;
        setEntries(data.data);
        setTotal(data.total);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "No se pudo cargar la tabla de puntos."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [gameId, season, offset, pageSize]);

  const activeGames = useMemo(() => games.filter((game) => game.isActive), [games]);

  function changeGame(value: string) {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setGameId(value);
    setSeason("");
  }

  function changeSeason(value: string) {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setSeason(value);
  }

  function changePage(page: number) {
    setIsLoading(true);
    setError(null);
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setPageSize(size);
  }

  function getGameName(id: string) {
    return games.find((game) => game.id === id)?.name ?? "Juego";
  }

  return {
    games,
    activeGames,
    gameId,
    season,
    seasons,
    offset,
    pageSize,
    entries,
    total,
    error,
    gamesError,
    isLoading,
    changeGame,
    changeSeason,
    changePage,
    changePageSize,
    getGameName,
  };
}
