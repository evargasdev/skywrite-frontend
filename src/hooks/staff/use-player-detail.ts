"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import * as yup from "yup";
import toast from "react-hot-toast";
import { requestInternalApi } from "@/lib/api/internal";
import type {
  CreditTransaction,
  CreditTransactionType,
  PaginatedResponse,
  StaffBadge,
  StaffPlayer,
  StaffPlayerBadge,
  StampTransaction,
} from "@/components/staff/types";
import type { PlayerProfile } from "@/components/player/api-types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

const creditTransactionSchema = yup.object({
  amount: yup
    .string()
    .trim()
    .matches(/^-?\d{1,8}(?:\.\d{1,2})?$/, "Ingresa un importe válido con hasta dos decimales.")
    .test("non-zero", "El importe no puede ser cero.", (value) => Number(value) !== 0)
    .required("Ingresa el importe."),
  type: yup
    .mixed<CreditTransactionType>()
    .oneOf([
      "TOURNAMENT_PRIZE",
      "TRADE_IN",
      "STORE_PURCHASE",
      "PREORDER_PAYMENT",
      "REFUND",
      "MANUAL_ADJUSTMENT",
    ])
    .required(),
  notes: yup.string().trim().max(4000).defined(),
  preorderId: yup
    .string()
    .trim()
    .test(
      "uuid-v4",
      "Ingresa un UUID válido para la preventa.",
      (value) =>
        !value ||
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          value,
        ),
    )
    .defined(),
});

export function usePlayerDetail(
  player: StaffPlayer,
  badges: StaffBadge[],
  onUpdate: (player: StaffPlayer) => void,
) {
  const [history, setHistory] = useState<StampTransaction[]>([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyOffset, setHistoryOffset] = useState(0);
  const [historyPageSize, setHistoryPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [creditBalance, setCreditBalance] = useState<string | null>(
    player.creditBalance ?? null,
  );
  const [creditTransactions, setCreditTransactions] = useState<CreditTransaction[]>([]);
  const [creditTransactionsTotal, setCreditTransactionsTotal] = useState(0);
  const [creditTransactionsOffset, setCreditTransactionsOffset] = useState(0);
  const [creditTransactionsPageSize, setCreditTransactionsPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoadingCredit, setIsLoadingCredit] = useState(true);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditType, setCreditType] = useState<CreditTransactionType>("MANUAL_ADJUSTMENT");
  const [creditNotes, setCreditNotes] = useState("");
  const [preorderId, setPreorderId] = useState("");
  const [assignedBadges, setAssignedBadges] = useState<StaffPlayerBadge[]>([]);
  const [allAssignedBadges, setAllAssignedBadges] = useState<StaffPlayerBadge[]>([]);
  const [assignedBadgesTotal, setAssignedBadgesTotal] = useState(0);
  const [assignedBadgesOffset, setAssignedBadgesOffset] = useState(0);
  const [assignedBadgesPageSize, setAssignedBadgesPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [badgeCatalog, setBadgeCatalog] = useState(badges);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stampsToAdd, setStampsToAdd] = useState("1");
  const [notes, setNotes] = useState("");
  const [badgeId, setBadgeId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [revision, setRevision] = useState(0);
  const [creditRevision, setCreditRevision] = useState(0);

  useEffect(() => {
    let active = true;
    const historyParams = new URLSearchParams({
      offset: String(historyOffset),
      limit: String(historyPageSize),
    });
    const badgeParams = new URLSearchParams({
      offset: String(assignedBadgesOffset),
      limit: String(assignedBadgesPageSize),
    });
    Promise.all([
      requestInternalApi<PaginatedResponse<StampTransaction>>(`/loyalty/stamps/profile/${player.id}?${historyParams}`),
      requestInternalApi<PaginatedResponse<StaffPlayerBadge>>(`/loyalty/profiles/${player.id}/badges?${badgeParams}`),
      requestInternalApi<PaginatedResponse<StaffPlayerBadge>>(`/loyalty/profiles/${player.id}/badges?limit=100`),
    ])
      .then(([stampResult, badgeResult, allBadgeResult]) => {
        if (!active) return;
        setHistory(stampResult.data.data);
        setHistoryTotal(stampResult.data.total);
        setAssignedBadges(badgeResult.data.data);
        setAssignedBadgesTotal(badgeResult.data.total);
        setAllAssignedBadges(allBadgeResult.data.data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudo cargar el perfil.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [assignedBadgesOffset, assignedBadgesPageSize, historyOffset, historyPageSize, player.id, revision]);

  useEffect(() => {
    let active = true;
    requestInternalApi<PlayerProfile>(`/profiles/${player.id}`)
      .then(({ data }) => {
        if (active) setCreditBalance(data.creditBalance ?? "0.00");
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "No se pudo cargar el saldo de crédito.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [player.id]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(creditTransactionsOffset),
      limit: String(creditTransactionsPageSize),
    });
    requestInternalApi<PaginatedResponse<CreditTransaction>>(
      `/profiles/${player.id}/credit/history?${params}`,
    )
      .then(({ data }) => {
        if (!active) return;
        setCreditTransactions(data.data);
        setCreditTransactionsTotal(data.total);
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
        if (active) setIsLoadingCredit(false);
      });
    return () => {
      active = false;
    };
  }, [
    creditRevision,
    creditTransactionsOffset,
    creditTransactionsPageSize,
    player.id,
  ]);

  useEffect(() => {
    let active = true;
    requestInternalApi<PaginatedResponse<StaffBadge>>("/loyalty/badges?limit=100")
      .then(({ data }) => {
        if (active) setBadgeCatalog(data.data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudieron cargar las insignias.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const availableBadges = useMemo(
    () => badgeCatalog.filter(
      (badge) => !allAssignedBadges.some((assignment) => assignment.badgeId === badge.id),
    ),
    [allAssignedBadges, badgeCatalog],
  );

  async function addStamps(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    let count: number;
    try {
      count = await yup
        .number()
        .integer()
        .min(1)
        .max(10 - player.currentStamps)
        .required()
        .validate(Number(stampsToAdd));
    } catch {
      setError("La cantidad supera los sellos disponibles en esta tarjeta.");
      return;
    }

    setIsSaving(true);
    try {
      const { data } = await requestInternalApi<{
        profile: StaffPlayer;
        transaction: StampTransaction;
      }>("/loyalty/stamps/scan", {
        method: "POST",
        body: JSON.stringify({
          qrToken: player.qrToken,
          stampsAdded: count,
          notes: notes.trim() || undefined,
        }),
      });
      onUpdate({ ...player, ...data.profile });
      setHistoryOffset(0);
      setRevision((value) => value + 1);
      setNotes("");
      toast.success("Sellos agregados.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudieron agregar sellos.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function assignBadge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!badgeId) return;
    setError(null);
    setIsSaving(true);
    try {
      await requestInternalApi(`/loyalty/badges/${badgeId}/award/${player.id}`, {
        method: "POST",
      });
      setBadgeId("");
      toast.success("Insignia asignada.");
      setAssignedBadgesOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo asignar la insignia.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function addCreditTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    let values: yup.InferType<typeof creditTransactionSchema>;
    try {
      values = await creditTransactionSchema.validate(
        {
          amount: creditAmount,
          type: creditType,
          notes: creditNotes,
          preorderId,
        },
        { abortEarly: true },
      );
    } catch (validationError) {
      setError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Revisa los datos del movimiento.",
      );
      return;
    }
    if (values.type === "PREORDER_PAYMENT" && Number(values.amount) >= 0) {
      setError("El pago de una preventa debe registrarse como un cargo negativo.");
      return;
    }

    setIsSaving(true);
    try {
      const { data } = await requestInternalApi<{
        profile: PlayerProfile;
        transaction: CreditTransaction;
      }>(`/profiles/${player.id}/credit`, {
        method: "POST",
        body: JSON.stringify({
          amount: Number(values.amount),
          type: values.type,
          notes: values.notes || undefined,
          preorderId:
            values.type === "PREORDER_PAYMENT"
              ? values.preorderId || undefined
              : undefined,
        }),
      });
      setCreditBalance(data.profile.creditBalance ?? "0.00");
      onUpdate({ ...player, creditBalance: data.profile.creditBalance });
      setCreditAmount("");
      setCreditNotes("");
      setPreorderId("");
      setCreditTransactionsOffset(0);
      setIsLoadingCredit(true);
      setCreditRevision((value) => value + 1);
      toast.success("Movimiento de crédito registrado.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo registrar el movimiento de crédito.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function removeBadge(item: StaffPlayerBadge) {
    setError(null);
    try {
      await requestInternalApi(
        `/loyalty/profiles/${player.id}/badges/${item.badgeId}`,
        { method: "DELETE" },
      );
      setAssignedBadgesOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo retirar la insignia.",
      );
    }
  }

  function changeHistoryPage(page: number) {
    setLoading(true);
    setHistoryOffset(page * historyPageSize);
  }

  function changeAssignedBadgesPage(page: number) {
    setLoading(true);
    setAssignedBadgesOffset(page * assignedBadgesPageSize);
  }

  function changeHistoryPageSize(size: number) {
    setLoading(true);
    setHistoryOffset(0);
    setHistoryPageSize(size);
  }

  function changeAssignedBadgesPageSize(size: number) {
    setLoading(true);
    setAssignedBadgesOffset(0);
    setAssignedBadgesPageSize(size);
  }

  function changeCreditTransactionsPage(page: number) {
    setIsLoadingCredit(true);
    setCreditTransactionsOffset(page * creditTransactionsPageSize);
  }

  function changeCreditTransactionsPageSize(size: number) {
    setIsLoadingCredit(true);
    setCreditTransactionsOffset(0);
    setCreditTransactionsPageSize(size);
  }

  return {
    history,
    historyTotal,
    historyOffset,
    historyPageSize,
    creditBalance,
    creditTransactions,
    creditTransactionsTotal,
    creditTransactionsOffset,
    creditTransactionsPageSize,
    isLoadingCredit,
    creditAmount,
    creditType,
    creditNotes,
    preorderId,
    assignedBadges,
    assignedBadgesTotal,
    assignedBadgesOffset,
    assignedBadgesPageSize,
    availableBadges,
    loading,
    error,
    stampsToAdd,
    notes,
    badgeId,
    isSaving,
    setStampsToAdd,
    setNotes,
    setCreditAmount,
    setCreditType,
    setCreditNotes,
    setPreorderId,
    setBadgeId,
    addStamps,
    addCreditTransaction,
    changeHistoryPage,
    changeAssignedBadgesPage,
    changeHistoryPageSize,
    changeAssignedBadgesPageSize,
    changeCreditTransactionsPage,
    changeCreditTransactionsPageSize,
    assignBadge,
    removeBadge,
  };
}
