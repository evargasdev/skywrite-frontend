"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import * as yup from "yup";
import toast from "react-hot-toast";
import { requestInternalApi } from "@/lib/api/internal";
import type { PaginatedResponse, StaffGame, StaffPlayer, StaffPreorder } from "@/components/staff/types";
import { formatCurrency, toCents } from "@/hooks/shared/money";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

const moneySchema = yup.string().trim().matches(/^\d{1,8}(?:\.\d{1,2})?$/, "Usa un importe válido.").required("Escribe el importe.");
const createSchema = yup.object({
  productName: yup.string().trim().min(1).max(255).required("Escribe el producto."),
  totalAmount: moneySchema,
  gameId: yup.string().uuid().nullable().defined(),
});

export const preorderStatuses: StaffPreorder["status"][] = [
  "RESERVED",
  "PARTIAL",
  "PAID",
  "DELIVERED",
  "CANCELLED",
];
export const preorderStatusNames: Record<StaffPreorder["status"], string> = {
  RESERVED: "Reservada",
  PARTIAL: "Pago parcial",
  PAID: "Liquidada",
  DELIVERED: "Entregada",
  CANCELLED: "Cancelada",
};
export const preorderStatusColors: Record<
  StaffPreorder["status"],
  "info" | "warning" | "success" | "gray" | "failure"
> = {
  RESERVED: "info",
  PARTIAL: "warning",
  PAID: "success",
  DELIVERED: "success",
  CANCELLED: "failure",
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useStaffPreorders() {
  const [preorders, setPreorders] = useState<StaffPreorder[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [games, setGames] = useState<StaffGame[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [pendingTotal, setPendingTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<StaffPlayer | null>(null);
  const [productName, setProductName] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [gameId, setGameId] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<StaffPreorder | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        offset: String(offset),
        limit: String(pageSize),
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      Promise.all([
        requestInternalApi<PaginatedResponse<StaffPreorder> & { pendingTotal: string }>(`/preorders?${params}`),
        requestInternalApi<PaginatedResponse<StaffGame>>("/games?limit=100"),
      ])
        .then(([ordersResult, gamesResult]) => {
          if (!active) return;
          setPreorders(ordersResult.data.data);
          setTotal(ordersResult.data.total);
          setPendingTotal(toCents(ordersResult.data.pendingTotal));
          setGames(gamesResult.data.data);
        })
        .catch((requestError: unknown) => {
          if (active) {
            setError(getErrorMessage(requestError, "No se pudieron cargar las preventas."));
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
  }, [offset, pageSize, search, statusFilter, revision]);

  const activeGames = useMemo(() => games.filter((game) => game.isActive), [games]);
  const preorderRows = useMemo(
    () => preorders.map((order) => {
      const totalCents = toCents(order.totalAmount);
      const paidCents = toCents(order.paidAmount);
      const remainingCents = Math.max(totalCents - paidCents, 0);
      return {
        order,
        totalCents,
        paidCents,
        remainingCents,
        isBusy: busyOrderId === order.id,
        canRegisterPayment:
          remainingCents > 0 && order.status !== "CANCELLED" && order.status !== "DELIVERED",
        canDeliver: order.status === "PAID",
        canCancel: order.status !== "CANCELLED" && order.status !== "DELIVERED",
      };
    }),
    [busyOrderId, preorders],
  );

  function changeSearch(value: string) {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setSearch(value);
  }

  function changeStatusFilter(value: string) {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setStatusFilter(value);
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

  function openCreate() {
    setSelectedPlayer(null);
    setProductName("");
    setTotalAmount("");
    setGameId("");
    setCreateError(null);
    setIsCreateOpen(true);
  }

  function openPayment(order: StaffPreorder) {
    setPaymentOrder(order);
    setPaymentAmount("");
    setPaymentError(null);
  }

  async function createPreorder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);
    if (!selectedPlayer) {
      setCreateError("Selecciona un jugador.");
      return;
    }
    let values: yup.InferType<typeof createSchema>;
    try {
      values = await createSchema.validate(
        { productName, totalAmount, gameId: gameId || null },
        { abortEarly: true },
      );
    } catch (validationError) {
      setCreateError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Revisa los datos.",
      );
      return;
    }

    setIsSaving(true);
    try {
      await requestInternalApi("/preorders", {
        method: "POST",
        body: JSON.stringify({ ...values, profileId: selectedPlayer.id }),
      });
      setIsCreateOpen(false);
      toast.success("Preventa asignada.");
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setCreateError(getErrorMessage(requestError, "No se pudo asignar la preventa."));
    } finally {
      setIsSaving(false);
    }
  }

  async function registerPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentOrder) return;
    setPaymentError(null);
    let amount: string;
    try {
      amount = await moneySchema.validate(paymentAmount, { abortEarly: true });
      if (toCents(amount) <= 0) throw new yup.ValidationError("El abono debe ser mayor que cero.");
      const remaining = toCents(paymentOrder.totalAmount) - toCents(paymentOrder.paidAmount);
      if (toCents(amount) > remaining) {
        throw new yup.ValidationError("El abono supera el saldo pendiente.");
      }
    } catch (validationError) {
      setPaymentError(
        validationError instanceof yup.ValidationError
          ? validationError.message
          : "Revisa el importe.",
      );
      return;
    }

    setIsSaving(true);
    try {
      await requestInternalApi(`/preorders/${paymentOrder.id}/payment`, {
        method: "POST",
        body: JSON.stringify({ amount }),
      });
      setPaymentOrder(null);
      setPaymentAmount("");
      toast.success("Abono registrado.");
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setPaymentError(getErrorMessage(requestError, "No se pudo registrar el abono."));
    } finally {
      setIsSaving(false);
    }
  }

  async function changeStatus(order: StaffPreorder, action: "cancel" | "deliver") {
    const message = action === "cancel"
      ? `¿Cancelar la preventa de "${order.productName}"?`
      : `¿Marcar como entregada la preventa de "${order.productName}"?`;
    if (!window.confirm(message)) return;
    setError(null);
    setBusyOrderId(order.id);
    try {
      await requestInternalApi(`/preorders/${order.id}/${action}`, { method: "POST" });
      toast.success(action === "cancel" ? "Preventa cancelada." : "Preventa marcada como entregada.");
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "No se pudo cambiar el estado."));
    } finally {
      setBusyOrderId(null);
    }
  }

  return {
    preorders,
    preorderRows,
    total,
    offset,
    pageSize,
    games,
    activeGames,
    statusFilter,
    isLoading,
    error,
    search,
    isCreateOpen,
    selectedPlayer,
    productName,
    totalAmount,
    gameId,
    createError,
    isSaving,
    paymentOrder,
    paymentAmount,
    paymentError,
    paymentRemaining: paymentOrder
      ? Math.max(toCents(paymentOrder.totalAmount) - toCents(paymentOrder.paidAmount), 0)
      : null,
    busyOrderId,
    pendingTotal,
    setSelectedPlayer,
    setProductName,
    setTotalAmount,
    setGameId,
    setPaymentAmount,
    setIsCreateOpen,
    setPaymentOrder,
    openCreate,
    openPayment,
    changeSearch,
    changeStatusFilter,
    changePage,
    changePageSize,
    createPreorder,
    registerPayment,
    changeStatus,
    formatCurrency,
    toCents,
  };
}
