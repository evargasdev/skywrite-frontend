"use client";

import {
  Badge,
  Button,
  Card,
  Label,
  Select,
  Textarea,
  TextInput,
} from "flowbite-react";
import { ScreenTitle } from "@/components/player/profile-screen";
import { ScreenSkeleton } from "@/components/player/skeleton";
import {
  categoryNames,
  statusColors,
  statusNames,
  ticketStatuses,
  useStaffTickets,
} from "@/hooks/staff/use-tickets";
import { StaffModal } from "./staff-modal";
import { ui } from "@/lib/ui";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { useToastMessage } from "@/hooks/shared/use-toast-message";

export function TicketAdminScreen() {
  const {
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
  } = useStaffTickets();
  useToastMessage(error);
  useToastMessage(formError);

  if (isLoading && tickets.length === 0 && !error)
    return <ScreenSkeleton rows={3} />;

  return (
    <div className={ui("screen-stack")}>
      <ScreenTitle title="Tickets" />
      <div className={ui("staff-filter-grid", "col-span-full")}>
        <div className={ui("form-field")}>
          <Label className={ui("field-label")} htmlFor="ticket-search">
            Buscar
          </Label>
          <TextInput
            id="ticket-search"
            onChange={(event) => changeSearch(event.target.value)}
            placeholder="Asunto o descripción"
            value={search}
          />
        </div>
        <div className={ui("form-field")}>
          <Label className={ui("field-label")} htmlFor="ticket-status-filter">
            Estado
          </Label>
          <Select
            id="ticket-status-filter"
            onChange={(event) => changeStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="">Todos</option>
            {ticketStatuses.map((item) => (
              <option key={item} value={item}>
                {statusNames[item]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {tickets.length === 0 && !isLoading ? (
        <Card className={ui("empty-card", "col-span-full")}>
          <p className={ui("empty-copy")}>Sin tickets</p>
        </Card>
      ) : (
        <div className={ui("record-list")}>
          {tickets.map((ticket) => (
            <button
              className={ui("staff-ticket-card")}
              key={ticket.id}
              onClick={() => openTicket(ticket)}
              type="button"
            >
              <span className={ui("staff-ticket-title")}>
                <strong>{ticket.subject}</strong>
                <Badge
                  className={ui("badge")}
                  color={statusColors[ticket.status]}
                >
                  {statusNames[ticket.status]}
                </Badge>
              </span>
              <span className={ui("staff-ticket-meta")}>
                {ticket.profile.name} · {ticket.profile.user.email}
              </span>
              <span className={ui("staff-ticket-meta")}>
                {categoryNames[ticket.category]}
              </span>
            </button>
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
        visibleCount={tickets.length}
      />

      <StaffModal
        open={Boolean(selectedTicket)}
        title="Solicitud"
        onClose={closeTicket}
        footer={
          <>
            <Button
              className={ui("staff-primary-button")}
              disabled={isSaving}
              form="staff-ticket-form"
              type="submit"
            >
              {isSaving ? "Guardando..." : "Guardar cambios"}
            </Button>
            <Button
              className={ui("secondary-button")}
              color="light"
              onClick={closeTicket}
              type="button"
            >
              Cerrar
            </Button>
          </>
        }
      >
        {selectedTicket && (
          <div className={ui("staff-ticket-detail")}>
            <div className={ui("staff-ticket-detail-meta")}>
              <Badge
                className={ui("badge")}
                color={statusColors[selectedTicket.status]}
              >
                {statusNames[selectedTicket.status]}
              </Badge>
              <span>{categoryNames[selectedTicket.category]}</span>
            </div>
            <h2 className={ui("break-all")}>{selectedTicket.subject}</h2>
            <p className={ui("staff-description", "break-inside-avoid", "break-all")}>
              {selectedTicket.description}
            </p>
            <p className={ui("staff-ticket-meta")}>
              {selectedTicket.profile.name} ·{" "}
              {selectedTicket.profile.user.email}
            </p>
            <form
              className={ui("staff-form")}
              id="staff-ticket-form"
              onSubmit={saveTicket}
            >
              <div className={ui("form-field")}>
                <Label className={ui("field-label")} htmlFor="ticket-status">
                  Estado
                </Label>
                <Select
                  id="ticket-status"
                  onChange={(event) => changeTicketStatus(event.target.value)}
                  value={status}
                >
                  {ticketStatuses.map((item) => (
                    <option key={item} value={item}>
                      {statusNames[item]}
                    </option>
                  ))}
                </Select>
              </div>
              <div className={ui("form-field")}>
                <Label className={ui("field-label")} htmlFor="ticket-reply">
                  Respuesta
                </Label>
                <Textarea
                  id="ticket-reply"
                  maxLength={4000}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Respuesta"
                  rows={4}
                  value={reply}
                />
              </div>
            </form>
          </div>
        )}
      </StaffModal>
    </div>
  );
}
