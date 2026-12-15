"use client";

import {
  Badge,
  Button,
  Card,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Select,
  Textarea,
  TextInput,
} from "flowbite-react";
import { ScreenSkeleton } from "./skeleton";
import { ScreenTitle } from "./profile-screen";
import {
  formatTicketDate,
  playerTicketCategoryLabels,
  playerTicketStatusColors,
  playerTicketStatusLabels,
  playerTicketStatuses,
  ticketCategories,
  usePlayerTickets,
} from "@/hooks/player/use-tickets";
import { ui } from "@/lib/ui";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { useToastMessage } from "@/hooks/shared/use-toast-message";

export function TicketsScreen() {
  const {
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
  } = usePlayerTickets();
  useToastMessage(error);
  useToastMessage(formError);

  if (!tickets && !error) return <ScreenSkeleton rows={3} />;

  return (
    <div className={ui("screen-stack")}>
      <div className={ui("screen-heading-row")}>
        <ScreenTitle title="Tickets" />
        <Button className={ui("screen-button")} onClick={openForm}>
          Nueva solicitud
        </Button>
      </div>

      <div className={ui("form-field", "xl:col-span-full")}>
        <Label
          className={ui("field-label")}
          htmlFor="player-ticket-status-filter"
        >
          Estado
        </Label>
        <Select
          id="player-ticket-status-filter"
          onChange={(event) => changeStatusFilter(event.target.value)}
          value={statusFilter}
        >
          <option value="">Todos</option>
          {playerTicketStatuses.map((status) => (
            <option key={status} value={status}>
              {playerTicketStatusLabels[status]}
            </option>
          ))}
        </Select>
      </div>

      {tickets?.length === 0 && !error ? (
        <Card className={ui("empty-card", "xl:col-span-full")}>
          <p className={ui("empty-copy")}>Sin tickets</p>
        </Card>
      ) : (
        <div className={ui("record-list", "xl:col-span-full")}>
          {(tickets ?? []).map((ticket) => (
            <Card className={ui("section-card")} key={ticket.id}>
              <div className={ui("record-card-heading")}>
                <div>
                  <span className={ui("eyebrow")}>
                    {playerTicketCategoryLabels[ticket.category]}
                  </span>
                  <h2>{ticket.subject}</h2>
                </div>
                <Badge
                  className={ui("badge")}
                  color={playerTicketStatusColors[ticket.status]}
                >
                  {playerTicketStatusLabels[ticket.status]}
                </Badge>
              </div>
              <p className={ui("ticket-description")}>{ticket.description}</p>
              {ticket.adminReply && (
                <div className={ui("ticket-reply")}>
                  <span className={ui("eyebrow")}>Respuesta</span>
                  <p>{ticket.adminReply}</p>
                </div>
              )}
              <p className={ui("record-date")}>
                {formatTicketDate(ticket.createdAt)}
              </p>
            </Card>
          ))}
        </div>
      )}
      <PaginationControls
        currentPage={offset / pageSize}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
        pageCount={Math.ceil(total / pageSize)}
        pageSize={pageSize}
        startIndex={offset}
        totalItems={total}
        visibleCount={tickets?.length ?? 0}
      />

      <Modal
        className={ui("modal-shell")}
        dismissible
        onClose={closeForm}
        show={isOpen}
        size="md"
      >
        <ModalHeader className="border-b border-line px-4 py-4 font-mono text-sm uppercase tracking-wide text-ink">
          Nueva solicitud
        </ModalHeader>
        <ModalBody className="max-h-[calc(100dvh-11rem)] overflow-y-auto p-4 text-ink">
          <form
            className={ui("ticket-form")}
            id="new-ticket-form"
            onSubmit={submit}
          >
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="ticket-category">
                Categoría
              </Label>
              <Select
                id="ticket-category"
                onChange={(event) => changeCategory(event.target.value)}
                value={category}
              >
                {ticketCategories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="ticket-subject">
                ¿Qué buscas?
              </Label>
              <TextInput
                id="ticket-subject"
                maxLength={255}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="¿Qué buscas?"
                required
                value={subject}
              />
            </div>
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="ticket-description">
                Descripción
              </Label>
              <Textarea
                id="ticket-description"
                maxLength={4000}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Detalles de la solicitud"
                required
                rows={4}
                value={description}
              />
            </div>
          </form>
        </ModalBody>
        <ModalFooter
          className={ui(
            "ticket-modal-footer",
            "[&_button]:min-h-11 [&_button]:rounded-[2px] [&_button]:font-mono [&_button]:text-xs [&_button:first-child]:border-ink [&_button:first-child]:bg-ink [&_button:first-child]:text-white [&_button:first-child:hover]:bg-zinc-800 [&_button:last-child]:border-line [&_button:last-child]:bg-white [&_button:last-child]:text-ink [&_button:last-child:hover]:border-ink [&_button:last-child:hover]:bg-subtle",
          )}
        >
          <Button
            className={ui("full-button")}
            disabled={isSubmitting}
            form="new-ticket-form"
            type="submit"
          >
            {isSubmitting ? "Enviando..." : "Enviar solicitud"}
          </Button>
          <Button color="light" onClick={closeForm} type="button">
            Cancelar
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
