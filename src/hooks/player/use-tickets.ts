"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as yup from "yup";
import toast from "react-hot-toast";
import { requestInternalApi } from "@/lib/api/internal";
import type { PaginatedResponse, PlayerTicket } from "@/components/player/api-types";
import { DEFAULT_PAGE_SIZE } from "@/hooks/shared/use-client-pagination";

export const ticketCategories = [
  { value: "GENERAL", label: "General" },
  { value: "CARD_REQUEST", label: "Solicitud de cartas" },
  { value: "PREORDER", label: "Preventa" },
] as const;

export const playerTicketStatusLabels: Record<PlayerTicket["status"], string> = {
  OPEN: "Abierto",
  IN_PROGRESS: "En progreso",
  RESOLVED: "Resuelto",
  CLOSED: "Cerrado",
};

export const playerTicketStatusColors: Record<
  PlayerTicket["status"],
  "info" | "warning" | "success" | "gray"
> = {
  OPEN: "info",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
  CLOSED: "gray",
};

export const playerTicketStatuses: PlayerTicket["status"][] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

export const playerTicketCategoryLabels: Record<PlayerTicket["category"], string> = {
  GENERAL: "General",
  CARD_REQUEST: "Solicitud de cartas",
  PREORDER: "Preventa",
};
function isTicketCategory(value: string): value is (typeof ticketCategories)[number]["value"] {
  return ticketCategories.some((category) => category.value === value);
}

const ticketSchema = yup.object({
  category: yup
    .mixed<(typeof ticketCategories)[number]["value"]>()
    .oneOf(ticketCategories.map(({ value }) => value), "Selecciona una categoría.")
    .required("Selecciona una categoría."),
  subject: yup.string().trim().min(1, "Escribe qué buscas.").max(255).required("Escribe qué buscas."),
  description: yup.string().trim().min(1, "Agrega una descripción.").max(4000).required("Agrega una descripción."),
});

export function formatTicketDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function usePlayerTickets() {
  const [tickets, setTickets] = useState<PlayerTicket[] | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [statusFilter, setStatusFilter] = useState<PlayerTicket["status"] | "">("");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<(typeof ticketCategories)[number]["value"]>("GENERAL");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      offset: String(offset),
      limit: String(pageSize),
    });
    if (statusFilter) params.set("status", statusFilter);
    requestInternalApi<PaginatedResponse<PlayerTicket>>(`/tickets/me?${params}`)
      .then(({ data }) => {
        if (active) {
          setTickets(data.data);
          setTotal(data.total);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "No se pudieron cargar los tickets.");
        }
      });

    return () => {
      active = false;
    };
  }, [offset, pageSize, revision, statusFilter]);

  function openForm() {
    setFormError(null);
    setIsOpen(true);
  }

  function closeForm() {
    setIsOpen(false);
    setFormError(null);
  }

  function changeCategory(value: string) {
    if (isTicketCategory(value)) setCategory(value);
  }

  function changeStatusFilter(value: string) {
    const status = playerTicketStatuses.find((item) => item === value);
    if (value === "" || status) {
      setTickets(null);
      setError(null);
      setOffset(0);
      setStatusFilter(status ?? "");
    }
  }

  function changePage(page: number) {
    setTickets(null);
    setError(null);
    setOffset(page * pageSize);
  }

  function changePageSize(size: number) {
    setTickets(null);
    setError(null);
    setOffset(0);
    setPageSize(size);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    let values: yup.InferType<typeof ticketSchema>;
    try {
      values = await ticketSchema.validate(
        { category, subject, description },
        { abortEarly: true },
      );
    } catch (validationError) {
      if (validationError instanceof yup.ValidationError) {
        setFormError(validationError.errors[0] ?? "Revisa los datos ingresados.");
        return;
      }
      throw validationError;
    }

    setIsSubmitting(true);
    try {
      await requestInternalApi<PlayerTicket>("/tickets", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setIsOpen(false);
      setSubject("");
      setDescription("");
      setCategory("GENERAL");
      toast.success("Solicitud enviada.");
      setError(null);
      setOffset(0);
      setRevision((value) => value + 1);
    } catch (requestError) {
      setFormError(requestError instanceof Error ? requestError.message : "No se pudo enviar la solicitud.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    tickets,
    total,
    offset,
    pageSize,
    statusFilter,
    error,
    formError,
    isOpen,
    category,
    subject,
    description,
    isSubmitting,
    setSubject,
    setDescription,
    changeCategory,
    changeStatusFilter,
    changePage,
    changePageSize,
    openForm,
    closeForm,
    submit,
  };
}
