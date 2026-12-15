"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as yup from "yup";
import { requestInternalApi } from "@/lib/api/internal";
import type {
  PaginatedResponse,
  StaffBadge,
  StaffPlayer,
} from "@/components/staff/types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

const badgeSchema = yup.object({
  name: yup.string().trim().min(1).max(255).required("Escribe el nombre de la insignia."),
  slug: yup
    .string()
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones.")
    .max(255)
    .required("Escribe el identificador de la insignia."),
  description: yup.string().trim().max(4000).defined(),
});

export function useStaffPlayers() {
  const [section, setSection] = useState<"players" | "badges">("players");
  const [search, setSearch] = useState("");
  const [players, setPlayers] = useState<StaffPlayer[]>([]);
  const [playersTotal, setPlayersTotal] = useState(0);
  const [playersOffset, setPlayersOffset] = useState(0);
  const [playersPageSize, setPlayersPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [badges, setBadges] = useState<StaffBadge[]>([]);
  const [badgesTotal, setBadgesTotal] = useState(0);
  const [badgesOffset, setBadgesOffset] = useState(0);
  const [badgesPageSize, setBadgesPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingBadges, setIsLoadingBadges] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [badgeError, setBadgeError] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<StaffPlayer | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [manualQr, setManualQr] = useState("");
  const [isLookingUpQr, setIsLookingUpQr] = useState(false);
  const [badgeDialog, setBadgeDialog] = useState(false);
  const [editingBadge, setEditingBadge] = useState<StaffBadge | null>(null);
  const [badgeName, setBadgeName] = useState("");
  const [badgeSlug, setBadgeSlug] = useState("");
  const [badgeDescription, setBadgeDescription] = useState("");
  const [badgeFormError, setBadgeFormError] = useState<string | null>(null);
  const [isSavingBadge, setIsSavingBadge] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        offset: String(playersOffset),
        limit: String(playersPageSize),
      });
      if (search.trim()) params.set("search", search.trim());
      requestInternalApi<PaginatedResponse<StaffPlayer>>(
        `/profiles?${params}`,
      )
        .then(({ data }) => {
          if (active) {
            setPlayers(data.data);
            setPlayersTotal(data.total);
          }
        })
        .catch((requestError: unknown) => {
          if (active) {
            setListError(
              requestError instanceof Error
                ? requestError.message
                : "No se pudieron cargar los jugadores.",
            );
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, search ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [playersOffset, playersPageSize, search, revision]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(badgesOffset),
      limit: String(badgesPageSize),
    });
    requestInternalApi<PaginatedResponse<StaffBadge>>(`/loyalty/badges?${params}`)
      .then(({ data }) => {
        if (active) {
          setBadges(data.data);
          setBadgesTotal(data.total);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setBadgeError(
            requestError instanceof Error
              ? requestError.message
              : "No se pudieron cargar las insignias.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingBadges(false);
      });
    return () => {
      active = false;
    };
  }, [badgesOffset, badgesPageSize, revision]);

  function changeSearch(value: string) {
    setIsLoading(true);
    setListError(null);
    setPlayersOffset(0);
    setSearch(value);
  }

  function changePlayersPage(page: number) {
    setIsLoading(true);
    setPlayersOffset(page * playersPageSize);
  }

  function changeBadgesPage(page: number) {
    setIsLoadingBadges(true);
    setBadgesOffset(page * badgesPageSize);
  }

  function changePlayersPageSize(size: number) {
    setIsLoading(true);
    setPlayersOffset(0);
    setPlayersPageSize(size);
  }

  function changeBadgesPageSize(size: number) {
    setIsLoadingBadges(true);
    setBadgesOffset(0);
    setBadgesPageSize(size);
  }

  function openScanner() {
    setScanError(null);
    setIsScannerOpen(true);
  }

  async function findByQr(rawValue: string) {
    setScanError(null);
    let token: string;
    try {
      token = await yup
        .string()
        .uuid("El código QR no contiene un token válido.")
        .required()
        .validate(rawValue.trim());
    } catch (validationError) {
      setScanError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Código QR no válido.",
      );
      return;
    }

    setIsLookingUpQr(true);
    try {
      const { data } = await requestInternalApi<StaffPlayer>(
        `/profiles/qr/${encodeURIComponent(token)}`,
      );
      setSelectedPlayer(data);
      setIsScannerOpen(false);
      setManualQr("");
    } catch (requestError) {
      setScanError(
        requestError instanceof Error ? requestError.message : "No se encontró el perfil.",
      );
    } finally {
      setIsLookingUpQr(false);
    }
  }

  function openNewBadge() {
    setEditingBadge(null);
    setBadgeName("");
    setBadgeSlug("");
    setBadgeDescription("");
    setBadgeFormError(null);
    setBadgeDialog(true);
  }

  function openEditBadge(badge: StaffBadge) {
    setEditingBadge(badge);
    setBadgeName(badge.name);
    setBadgeSlug(badge.slug);
    setBadgeDescription(badge.description ?? "");
    setBadgeFormError(null);
    setBadgeDialog(true);
  }

  async function saveBadge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBadgeFormError(null);
    let values: yup.InferType<typeof badgeSchema>;
    try {
      values = await badgeSchema.validate(
        { name: badgeName, slug: badgeSlug, description: badgeDescription },
        { abortEarly: true },
      );
    } catch (validationError) {
      setBadgeFormError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Revisa los datos.",
      );
      return;
    }

    setIsSavingBadge(true);
    try {
      await requestInternalApi(
        editingBadge ? `/loyalty/badges/${editingBadge.id}` : "/loyalty/badges",
        {
          method: editingBadge ? "PATCH" : "POST",
          body: JSON.stringify({ ...values, description: values.description || null }),
        },
      );
      setBadgeDialog(false);
      setBadgesOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setBadgeFormError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo guardar la insignia.",
      );
    } finally {
      setIsSavingBadge(false);
    }
  }

  async function deleteBadge(badge: StaffBadge) {
    if (!window.confirm(`¿Eliminar la insignia "${badge.name}"?`)) return;
    try {
      await requestInternalApi(`/loyalty/badges/${badge.id}`, { method: "DELETE" });
      setBadgesOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setBadgeError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo eliminar la insignia.",
      );
    }
  }

  function updatePlayer(player: StaffPlayer) {
    setSelectedPlayer(player);
    setRevision((value) => value + 1);
  }

  return {
    section,
    search,
    players,
    playersTotal,
    playersOffset,
    playersPageSize,
    badges,
    badgesTotal,
    badgesOffset,
    badgesPageSize,
    isLoading,
    isLoadingBadges,
    listError,
    badgeError,
    selectedPlayer,
    isScannerOpen,
    scanError,
    setScanError,
    manualQr,
    isLookingUpQr,
    badgeDialog,
    editingBadge,
    badgeName,
    badgeSlug,
    badgeDescription,
    badgeFormError,
    isSavingBadge,
    setSection,
    setSelectedPlayer,
    setIsScannerOpen,
    setManualQr,
    setBadgeDialog,
    setBadgeName,
    setBadgeSlug,
    setBadgeDescription,
    changeSearch,
    changePlayersPage,
    changeBadgesPage,
    changePlayersPageSize,
    changeBadgesPageSize,
    openScanner,
    findByQr,
    openNewBadge,
    openEditBadge,
    saveBadge,
    deleteBadge,
    updatePlayer,
  };
}
