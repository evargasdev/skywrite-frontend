"use client";

import { useEffect, useMemo, useState } from "react";
import { requestInternalApi } from "@/lib/api/internal";
import type { PaginatedResponse, Preorder } from "@/components/player/api-types";
import { formatCurrency, toCents } from "@/hooks/shared/money";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

export { formatCurrency, toCents };

export function formatPreorderDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export const playerPreorderStatusLabels: Record<Preorder["status"], string> = {
  RESERVED: "Reservada",
  PARTIAL: "Pago parcial",
  PAID: "Liquidada",
  DELIVERED: "Entregada",
  CANCELLED: "Cancelada",
};

export const playerPreorderStatusColors: Record<
  Preorder["status"],
  "info" | "warning" | "success" | "gray" | "failure"
> = {
  RESERVED: "info",
  PARTIAL: "warning",
  PAID: "success",
  DELIVERED: "success",
  CANCELLED: "failure",
};

export function usePreorders() {
  const [preorders, setPreorders] = useState<Preorder[] | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [pendingCents, setPendingCents] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(offset),
      limit: String(pageSize),
    });
    requestInternalApi<PaginatedResponse<Preorder> & { pendingTotal: string }>(`/preorders/me?${params}`)
      .then(({ data }) => {
        if (active) {
          setPreorders(data.data);
          setTotal(data.total);
          setPendingCents(toCents(data.pendingTotal));
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudieron cargar las preventas.");
        }
      });

    return () => {
      active = false;
    };
  }, [offset, pageSize]);

  const preorderRows = useMemo(
    () => (preorders ?? []).map((preorder) => {
      const totalCents = toCents(preorder.totalAmount);
      const paidCents = toCents(preorder.paidAmount);
      return {
        ...preorder,
        totalCents,
        paidCents,
        pendingCents: Math.max(totalCents - paidCents, 0),
        statusLabel: playerPreorderStatusLabels[preorder.status],
        statusColor: playerPreorderStatusColors[preorder.status],
        createdAtLabel: formatPreorderDate(preorder.createdAt),
      };
    }),
    [preorders],
  );

  function changePage(page: number) {
    setPreorders(null);
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setPreorders(null);
    setOffset(0);
    setPageSize(size);
  }

  return {
    preorders,
    preorderRows,
    pendingCents,
    total,
    offset,
    pageSize,
    changePage,
    changePageSize,
    error,
  };
}
