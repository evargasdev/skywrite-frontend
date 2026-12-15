"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as yup from "yup";
import { requestInternalApi } from "@/lib/api/internal";
import type { PaginatedResponse, StaffGame } from "@/components/staff/types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

const gameSchema = yup.object({
  name: yup.string().trim().min(1).max(255).required("Escribe el nombre del juego."),
  slug: yup
    .string()
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones.")
    .max(255)
    .required("Escribe el identificador del juego."),
});

export function useGames() {
  const [games, setGames] = useState<StaffGame[] | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<StaffGame | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [busyGameId, setBusyGameId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(offset),
      limit: String(pageSize),
    });
    requestInternalApi<PaginatedResponse<StaffGame>>(`/games?${params}`)
      .then(({ data }) => {
        if (active) {
          setGames(data.data);
          setTotal(data.total);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudieron cargar los juegos.");
        }
      });
    return () => {
      active = false;
    };
  }, [offset, pageSize, revision]);

  function changePage(page: number) {
    setGames(null);
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setGames(null);
    setOffset(0);
    setPageSize(size);
  }

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setFormError(null);
    setIsOpen(true);
  }

  function openEdit(game: StaffGame) {
    setEditing(game);
    setName(game.name);
    setSlug(game.slug);
    setFormError(null);
    setIsOpen(true);
  }

  function closeForm() {
    setIsOpen(false);
    setFormError(null);
  }

  async function saveGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    let values: yup.InferType<typeof gameSchema>;
    try {
      values = await gameSchema.validate({ name, slug }, { abortEarly: true });
    } catch (validationError) {
      setFormError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Revisa los datos.",
      );
      return;
    }

    setIsSaving(true);
    try {
      await requestInternalApi(editing ? `/games/${editing.id}` : "/games", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(values),
      });
      setIsOpen(false);
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setFormError(requestError instanceof Error ? requestError.message : "No se pudo guardar el juego.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleActive(game: StaffGame) {
    setError(null);
    setBusyGameId(game.id);
    try {
      await requestInternalApi(`/games/${game.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !game.isActive }),
      });
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "No se pudo cambiar el estado.");
    } finally {
      setBusyGameId(null);
    }
  }

  async function deleteGame(game: StaffGame) {
    if (!window.confirm(`¿Eliminar "${game.name}" del catálogo?`)) return;
    setError(null);
    setBusyGameId(game.id);
    try {
      await requestInternalApi(`/games/${game.id}`, { method: "DELETE" });
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "No se pudo eliminar el juego.");
    } finally {
      setBusyGameId(null);
    }
  }

  return {
    games,
    total,
    offset,
    pageSize,
    error,
    formError,
    isOpen,
    editing,
    name,
    slug,
    isSaving,
    busyGameId,
    setName,
    setSlug,
    openCreate,
    openEdit,
    closeForm,
    saveGame,
    toggleActive,
    deleteGame,
    changePage,
    changePageSize,
  };
}
