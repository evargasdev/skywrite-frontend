"use client";

import { Badge, Button, Card, Label, Select, TextInput } from "flowbite-react";
import { ScreenSkeleton } from "@/components/player/skeleton";
import { ScreenTitle } from "@/components/player/profile-screen";
import { PlayerSearch } from "./player-search";
import { StaffModal } from "./staff-modal";
import {
  preorderStatuses,
  preorderStatusColors,
  preorderStatusNames,
  useStaffPreorders,
} from "@/hooks/staff/use-preorders";
import { ui } from "@/lib/ui";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { useToastMessage } from "@/hooks/shared/use-toast-message";

export function PreorderAdminScreen() {
  const {
    preorders,
    preorderRows,
    total,
    offset,
    pageSize,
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
    paymentRemaining,
    pendingTotal,
    changeStatusFilter,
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
    changePage,
    changePageSize,
    createPreorder,
    registerPayment,
    changeStatus,
    formatCurrency,
  } = useStaffPreorders();
  useToastMessage(error);
  useToastMessage(createError);
  useToastMessage(paymentError);

  if (isLoading && preorders.length === 0 && !error) return <ScreenSkeleton rows={3} />;

  return (
    <div className={ui("screen-stack")}>
      <div className={ui("screen-heading-row")}>
        <ScreenTitle title="Preventas" />
        <Button className={ui("staff-primary-button")} onClick={openCreate}>Asignar preventa</Button>
      </div>
      <Card className={ui("pending-summary")}>
        <span className={ui("eyebrow")}>Saldo pendiente por cobrar</span>
        <strong>{formatCurrency(pendingTotal)}</strong>
      </Card>

      <div className={ui("staff-filter-grid", "xl:col-span-2")}>
        <div className={ui("form-field")}>
          <Label className={ui("field-label")} htmlFor="preorder-search">Buscar producto</Label>
          <TextInput
            id="preorder-search"
            onChange={(event) => changeSearch(event.target.value)}
            placeholder="Nombre del producto"
            value={search}
          />
        </div>
        <div className={ui("form-field")}>
          <Label className={ui("field-label")} htmlFor="preorder-status">Estado</Label>
          <Select id="preorder-status" onChange={(event) => changeStatusFilter(event.target.value)} value={statusFilter}>
            <option value="">Todos</option>
            {preorderStatuses.map((item) => <option key={item} value={item}>{preorderStatusNames[item]}</option>)}
          </Select>
        </div>
      </div>
      {preorders.length === 0 && !isLoading ? (
        <Card className={ui("empty-card", "xl:col-span-2")}><p className={ui("empty-copy")}>Sin preventas</p></Card>
      ) : (
        <div className={ui("record-list", "xl:col-span-2")}>
          {preorderRows.map((row) => {
            const { order } = row;
            return (
              <Card className={ui("staff-record-card")} key={order.id}>
                <div className={ui("staff-record-heading")}>
                  <div>
                    <span className={ui("eyebrow")}>{order.profile.name} · {order.profile.user.email}</span>
                    <h2>{order.productName}</h2>
                    <p className={ui("staff-ticket-meta")}>{order.game?.name ?? "Sin juego vinculado"}</p>
                  </div>
                  <Badge className={ui("badge")} color={preorderStatusColors[order.status]}>{preorderStatusNames[order.status]}</Badge>
                </div>
                <dl className={ui("staff-amount-details")}>
                  <div><dt>Total</dt><dd>{formatCurrency(row.totalCents)}</dd></div>
                  <div><dt>Abonado</dt><dd>{formatCurrency(row.paidCents)}</dd></div>
                  <div><dt>Pendiente</dt><dd>{formatCurrency(row.remainingCents)}</dd></div>
                </dl>
                <div className={ui("staff-card-actions")}>
                  {row.canRegisterPayment && (
                    <Button
                      className={ui("secondary-button")}
                      color="light"
                      onClick={() => openPayment(order)}
                      size="xs"
                    >
                      Registrar abono
                    </Button>
                  )}
                  {row.canDeliver && (
                    <Button color="success" disabled={row.isBusy} onClick={() => void changeStatus(order, "deliver")} size="xs">
                      Marcar entregada
                    </Button>
                  )}
                  {row.canCancel && (
                    <Button color="failure" disabled={row.isBusy} onClick={() => void changeStatus(order, "cancel")} size="xs">
                      Cancelar
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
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
        visibleCount={preorderRows.length}
      />

      <StaffModal
        open={isCreateOpen}
        title="Asignar preventa"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <>
            <Button className={ui("staff-primary-button")} disabled={isSaving} form="staff-preorder-form" type="submit">
              {isSaving ? "Guardando..." : "Asignar"}
            </Button>
            <Button className={ui("secondary-button")} color="light" onClick={() => setIsCreateOpen(false)} type="button">Cancelar</Button>
          </>
        }
      >
        <form className={ui("staff-form")} id="staff-preorder-form" onSubmit={createPreorder}>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="preorder-player">Jugador</Label>
            <PlayerSearch id="preorder-player" onChange={setSelectedPlayer} value={selectedPlayer} />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="preorder-product">Producto</Label>
            <TextInput id="preorder-product" maxLength={255} onChange={(event) => setProductName(event.target.value)} value={productName} />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="preorder-game">Juego (opcional)</Label>
            <Select id="preorder-game" onChange={(event) => setGameId(event.target.value)} value={gameId}>
              <option value="">Sin juego vinculado</option>
              {activeGames.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
            </Select>
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="preorder-total">Importe total (MXN)</Label>
            <TextInput id="preorder-total" inputMode="decimal" onChange={(event) => setTotalAmount(event.target.value)} placeholder="0.00" value={totalAmount} />
          </div>
        </form>
      </StaffModal>

      <StaffModal
        open={Boolean(paymentOrder)}
        title="Registrar abono"
        onClose={() => setPaymentOrder(null)}
        footer={
          <>
            <Button className={ui("staff-primary-button")} disabled={isSaving} form="staff-payment-form" type="submit">
              {isSaving ? "Guardando..." : "Registrar abono"}
            </Button>
            <Button className={ui("secondary-button")} color="light" onClick={() => setPaymentOrder(null)} type="button">Cancelar</Button>
          </>
        }
      >
        {paymentOrder && (
          <form className={ui("staff-form")} id="staff-payment-form" onSubmit={registerPayment}>
            <p className={ui("staff-description")}>
              {paymentOrder.productName} · Pendiente {formatCurrency(paymentRemaining ?? 0)}
            </p>
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="payment-amount">Importe del abono (MXN)</Label>
              <TextInput id="payment-amount" inputMode="decimal" onChange={(event) => setPaymentAmount(event.target.value)} placeholder="0.00" value={paymentAmount} />
            </div>
          </form>
        )}
      </StaffModal>
    </div>
  );
}
