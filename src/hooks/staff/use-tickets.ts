"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as yup from "yup";
import toast from "react-hot-toast";
import { requestInternalApi } from "@/lib/api/internal";
import type { PaginatedResponse, StaffTicket } from "@/components/staff/types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

export const ticketStatuses: StaffTicket["status"][] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

export const ticketPageSize = DEFAULT_PAGE_SIZE;

export const statusNames: Record<StaffTicket["status"], string> = {
  OPEN: "Abierto",
  IN_PROGRESS: "En progreso",
  RESOLVED: "Resuelto",
  CLOSED: "Cerrado",
};

export const statusColors: Record<
  StaffTicket["status"],
  "info" | "warning" | "success" | "gray"
> = {
  OPEN: "info",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
  CLOSED: "gray",
};

export const categoryNames: Record<StaffTicket["category"], string> = {
  GENERAL: "General",
  CARD_REQUEST: "Solicitud de cartas",
  PREORDER: "Preventa",
};

function isTicketStatus(value: string): value is StaffTicket["status"] {
  return ticketStatuses.some((status) => status === value);
}

const replySchema = yup.object({
  reply: yup.string().trim().min(1).max(4000).required("Escribe una respuesta."),
});

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useStaffTickets() {
  const [tickets, setTickets] = useState<StaffTicket[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StaffTicket["status"] | "">("");
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(ticketPageSize);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<StaffTicket | null>(null);
  const [status, setStatus] = useState<StaffTicket["status"]>("OPEN");
  const [reply, setReply] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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

      requestInternalApi<PaginatedResponse<StaffTicket>>(`/tickets?${params}`)
        .then(({ data }) => {
          if (active) {
            setTickets(data.data);
            setTotal(data.total);
          }
        })
        .catch((requestError: unknown) => {
          if (active) {
            setError(getErrorMessage(requestError, "No se pudieron cargar los tickets."));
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

  function changeSearch(value: string) {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setSearch(value);
  }

  function changeStatusFilter(value: string) {
    if (value === "" || isTicketStatus(value)) {
      setIsLoading(true);
      setError(null);
      setOffset(0);
      setStatusFilter(value);
    }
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

  function changeTicketStatus(value: string) {
    if (isTicketStatus(value)) setStatus(value);
  }

  function openTicket(ticket: StaffTicket) {
    setSelectedTicket(ticket);
    setStatus(ticket.status);
    setReply(ticket.adminReply ?? "");
    setFormError(null);
  }

  function closeTicket() {
    setSelectedTicket(null);
    setFormError(null);
  }

  async function saveTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTicket) return;
    setFormError(null);

    let validatedReply = "";
    if (reply.trim()) {
      try {
        validatedReply = (await replySchema.validate({ reply }, { abortEarly: true })).reply;
      } catch (validationError) {
        setFormError(
          validationError instanceof yup.ValidationError
            ? validationError.message
            : "Revisa la respuesta.",
        );
        return;
      }
    }

    const replyChanged = Boolean(
      validatedReply && validatedReply !== selectedTicket.adminReply,
    );
    const statusChanged = status !== selectedTicket.status;
    if (!replyChanged && !statusChanged) {
      setFormError("Cambia el estado o escribe una respuesta.");
      return;
    }

    setIsSaving(true);
    try {
      if (replyChanged) {
        await requestInternalApi(`/tickets/${selectedTicket.id}/reply`, {
          method: "PATCH",
          body: JSON.stringify({ reply: validatedReply }),
        });
      }
      if (statusChanged) {
        await requestInternalApi(`/tickets/${selectedTicket.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
      }
      setSelectedTicket(null);
      toast.success("Ticket actualizado.");
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, "No se pudo actualizar el ticket."));
    } finally {
      setIsSaving(false);
    }
  }

  return {
    tickets,
    total,
    offset,
    pageSize,
    search,
    statusFilter,
    isLoading,
    error,
    selectedTicket,
    status,
    reply,
    formError,
    isSaving,
    changeSearch,
    changeStatusFilter,
    changePage,
    changePageSize,
    changeTicketStatus,
    setReply,
    openTicket,
    closeTicket,
    saveTicket,
  };
}
