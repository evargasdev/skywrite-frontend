"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import * as yup from "yup";
import { requestInternalApi } from "@/lib/api/internal";
import type {
  PaginatedResponse,
  StaffGame,
  StaffLeaderboardEntry,
  StaffPlayer,
} from "@/components/staff/types";

export const leaderboardPageSize = 30;

const pointsSchema = yup.object({
  gameId: yup.string().uuid().required("Selecciona un juego."),
  season: yup.string().trim().min(1).max(50).required("Escribe la temporada."),
  points: yup.number().integer().min(0).required("Escribe los puntos."),
  matchesPlayed: yup.number().integer().min(0).required("Escribe las partidas."),
});

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useStaffLeaderboard() {
  const [games, setGames] = useState<StaffGame[]>([]);
  const [gameId, setGameId] = useState("");
  const [season, setSeason] = useState("");
  const [seasons, setSeasons] = useState<string[]>([]);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(leaderboardPageSize);
  const [entries, setEntries] = useState<StaffLeaderboardEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<StaffPlayer | null>(null);
  const [formGameId, setFormGameId] = useState("");
  const [formSeason, setFormSeason] = useState("");
  const [points, setPoints] = useState("0");
  const [matchesPlayed, setMatchesPlayed] = useState("0");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<StaffLeaderboardEntry | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    requestInternalApi<PaginatedResponse<StaffGame>>("/games?limit=100")
      .then(({ data }) => {
        if (active) setGames(data.data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "No se pudieron cargar los juegos."));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const seasonParams = new URLSearchParams();
    if (gameId) seasonParams.set("gameId", gameId);
    const params = new URLSearchParams({
      offset: String(offset),
      limit: String(pageSize),
    });
    if (gameId) params.set("gameId", gameId);
    if (season) params.set("season", season);

    Promise.all([
      requestInternalApi<string[]>(`/leaderboards/seasons${seasonParams.size ? `?${seasonParams}` : ""}`),
      requestInternalApi<PaginatedResponse<StaffLeaderboardEntry>>(`/leaderboards?${params}`),
    ])
      .then(([seasonResult, leaderboardResult]) => {
        if (!active) return;
        setSeasons(seasonResult.data);
        setEntries(leaderboardResult.data.data);
        setTotal(leaderboardResult.data.total);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "No se pudo cargar la tabla."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [gameId, season, offset, pageSize, revision]);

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
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setIsLoading(true);
    setOffset(0);
    setPageSize(size);
  }

  function openAddPoints() {
    setEditing(null);
    setSelectedPlayer(null);
    setFormGameId(gameId);
    setFormSeason(season);
    setPoints("0");
    setMatchesPlayed("0");
    setFormError(null);
    setIsOpen(true);
  }

  function openEdit(entry: StaffLeaderboardEntry) {
    setEditing(entry);
    setFormGameId(entry.gameId);
    setFormSeason(entry.season);
    setPoints(String(entry.points));
    setMatchesPlayed(String(entry.matchesPlayed));
    setFormError(null);
    setIsOpen(true);
  }

  function closeForm() {
    setIsOpen(false);
    setFormError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    let values: yup.InferType<typeof pointsSchema>;
    try {
      values = await pointsSchema.validate(
        {
          gameId: formGameId,
          season: formSeason,
          points: Number(points),
          matchesPlayed: Number(matchesPlayed),
        },
        { abortEarly: true },
      );
    } catch (validationError) {
      setFormError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Revisa los datos.",
      );
      return;
    }
    if (!editing && !selectedPlayer) {
      setFormError("Selecciona un jugador.");
      return;
    }

    setIsSaving(true);
    try {
      if (editing) {
        await requestInternalApi(`/leaderboards/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify({ points: values.points, matchesPlayed: values.matchesPlayed }),
        });
      } else {
        await requestInternalApi("/leaderboards/points/add", {
          method: "POST",
          body: JSON.stringify({ ...values, profileId: selectedPlayer?.id }),
        });
        setGameId(values.gameId);
        setSeason(values.season);
        setOffset(0);
      }
      setIsOpen(false);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, "No se pudo guardar el ranking."));
    } finally {
      setIsSaving(false);
    }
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
    isLoading,
    error,
    isOpen,
    selectedPlayer,
    formGameId,
    formSeason,
    points,
    matchesPlayed,
    formError,
    isSaving,
    editing,
    setFormGameId,
    setFormSeason,
    setPoints,
    setMatchesPlayed,
    setSelectedPlayer,
    changeGame,
    changeSeason,
    changePage,
    changePageSize,
    openAddPoints,
    openEdit,
    closeForm,
    submit,
    getGameName,
  };
}
