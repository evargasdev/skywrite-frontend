"use client";

import {
  Badge,
  Button,
  Card,
  Label,
  Select,
  TextInput,
  Textarea,
} from "flowbite-react";
import type { StaffBadge, StaffPlayer } from "./types";
import { QrCamera } from "./qr-camera";
import { StaffModal } from "./staff-modal";
import { ScreenSkeleton } from "@/components/player/skeleton";
import { ScreenTitle } from "@/components/player/profile-screen";
import { useStaffPlayers } from "@/hooks/staff/use-players";
import { usePlayerDetail } from "@/hooks/staff/use-player-detail";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { formatCurrency, toCents } from "@/hooks/shared/money";
import { CREDIT_TRANSACTION_LABELS } from "@/components/player/api-types";

export function PlayersScreen() {
  const {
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
  } = useStaffPlayers();
  useToastMessage(listError);
  useToastMessage(badgeError);
  useToastMessage(scanError);
  useToastMessage(badgeFormError);

  if (isLoading && players.length === 0 && !listError) {
    return <ScreenSkeleton rows={3} />;
  }

  return (
    <div className={ui("screen-stack")}>
      <ScreenTitle title="Jugadores" />
      <div className={ui("staff-subnav")} role="tablist" aria-label="Jugadores e insignias">
        <button
          aria-selected={section === "players"}
          className={ui("staff-subnav-button")}
          onClick={() => setSection("players")}
          role="tab"
          type="button"
        >
          Jugadores
        </button>
        <button
          aria-selected={section === "badges"}
          className={ui("staff-subnav-button")}
          onClick={() => setSection("badges")}
          role="tab"
          type="button"
        >
          Insignias
        </button>
      </div>

      {section === "players" ? (
        <>
          <div className={ui("staff-action-row")}>
            <Button className={ui("staff-primary-button")} onClick={openScanner}>
              Escanear QR
            </Button>
          </div>
          <div className={ui("form-field", "col-span-full")}>
            <Label className={ui("field-label")} htmlFor="staff-player-filter">Buscar jugador</Label>
            <TextInput
              id="staff-player-filter"
              onChange={(event) => changeSearch(event.target.value)}
              placeholder="Nombre, correo o teléfono"
              value={search}
            />
          </div>
          {players.length === 0 && !isLoading ? (
            <Card className={ui("empty-card", "col-span-full")}><p className={ui("empty-copy")}>Sin resultados</p></Card>
          ) : (
            <div className={ui("record-list")}>
              {players.map((player) => (
                <button
                  className={ui("staff-player-card")}
                  key={player.id}
                  onClick={() => setSelectedPlayer(player)}
                  type="button"
                >
                  <span className={ui("staff-avatar")} aria-hidden="true">{player.name.slice(0, 1).toUpperCase()}</span>
                  <span className={ui("staff-player-copy")}>
                    <strong>{player.name}</strong>
                    <span>{player.user.email}</span>
                    <span>{player.phoneNumber}</span>
                  </span>
                  <Badge className={ui("badge")} color="success">{player.currentStamps}/10</Badge>
                </button>
              ))}
            </div>
          )}
          <PaginationControls
            currentPage={playersOffset / playersPageSize}
            onPageChange={changePlayersPage}
            onPageSizeChange={changePlayersPageSize}
            pageCount={Math.ceil(playersTotal / playersPageSize)}
            pageSize={playersPageSize}
            startIndex={playersOffset}
            totalItems={playersTotal}
            visibleCount={players.length}
          />
        </>
      ) : (
        <>
          <div className={ui("staff-action-row")}>
            <Button className={ui("staff-primary-button")} onClick={openNewBadge}>Nueva insignia</Button>
          </div>
          {isLoadingBadges ? (
            <ScreenSkeleton rows={2} />
          ) : badges.length === 0 ? (
            <Card className={ui("empty-card", "col-span-full")}><p className={ui("empty-copy")}>Sin insignias</p></Card>
          ) : (
            <div className={ui("record-list")}>
              {badges.map((badge) => (
                <Card className={ui("staff-record-card")} key={badge.id}>
                  <div className={ui("staff-record-heading")}>
                    <div>
                      <span className={ui("eyebrow")}>{badge.slug}</span>
                      <h2>{badge.name}</h2>
                    </div>
                    <div className={ui("staff-card-actions")}>
                      <Button className={ui("secondary-button")} color="light" onClick={() => openEditBadge(badge)} size="xs">Editar</Button>
                      <Button color="failure" onClick={() => void deleteBadge(badge)} size="xs">Eliminar</Button>
                    </div>
                  </div>
                  {badge.description && <p className={ui("staff-description")}>{badge.description}</p>}
                </Card>
              ))}
            </div>
          )}
          <PaginationControls
            currentPage={badgesOffset / badgesPageSize}
            onPageChange={changeBadgesPage}
            onPageSizeChange={changeBadgesPageSize}
            pageCount={Math.ceil(badgesTotal / badgesPageSize)}
            pageSize={badgesPageSize}
            startIndex={badgesOffset}
            totalItems={badgesTotal}
            visibleCount={badges.length}
          />
        </>
      )}

      <StaffModal
        open={isScannerOpen}
        title="Escanear código QR"
        onClose={() => setIsScannerOpen(false)}
      >
        <div className={ui("scanner-frame")}>
          <QrCamera
            onError={setScanError}
            onScan={(token) => void findByQr(token)}
          />
        </div>
        <p className={ui("staff-description")}>Apunta la cámara al código QR del jugador.</p>
        <form
          className={ui("manual-qr-form")}
          onSubmit={(event) => {
            event.preventDefault();
            void findByQr(manualQr);
          }}
        >
          <Label className={ui("field-label")} htmlFor="manual-qr-token">Token QR manual</Label>
          <TextInput
            id="manual-qr-token"
            onChange={(event) => setManualQr(event.target.value)}
            placeholder="00000000-0000-4000-8000-000000000000"
            value={manualQr}
          />
          <Button className={ui("staff-primary-button")} disabled={isLookingUpQr} type="submit">
            {isLookingUpQr ? "Buscando..." : "Buscar jugador"}
          </Button>
        </form>
      </StaffModal>

      <StaffModal
        open={badgeDialog}
        title={editingBadge ? "Editar insignia" : "Nueva insignia"}
        onClose={() => setBadgeDialog(false)}
        footer={
          <>
            <Button
              className={ui("staff-primary-button")}
              disabled={isSavingBadge}
              form="staff-badge-form"
              type="submit"
            >
              {isSavingBadge ? "Guardando..." : "Guardar"}
            </Button>
            <Button className={ui("secondary-button")} color="light" onClick={() => setBadgeDialog(false)} type="button">Cancelar</Button>
          </>
        }
      >
        <form className={ui("staff-form")} id="staff-badge-form" onSubmit={saveBadge}>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="badge-name">Nombre</Label>
            <TextInput id="badge-name" onChange={(event) => setBadgeName(event.target.value)} value={badgeName} />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="badge-slug">Identificador</Label>
            <TextInput id="badge-slug" onChange={(event) => setBadgeSlug(event.target.value)} value={badgeSlug} />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="badge-description">Descripción</Label>
            <Textarea id="badge-description" onChange={(event) => setBadgeDescription(event.target.value)} rows={3} value={badgeDescription} />
          </div>
        </form>
      </StaffModal>

      {selectedPlayer && (
        <PlayerDetailModal
          badges={badges}
          onClose={() => setSelectedPlayer(null)}
          onUpdate={updatePlayer}
          player={selectedPlayer}
        />
      )}
    </div>
  );
}

function PlayerDetailModal({
  player,
  badges,
  onClose,
  onUpdate,
}: {
  player: StaffPlayer;
  badges: StaffBadge[];
  onClose: () => void;
  onUpdate: (player: StaffPlayer) => void;
}) {
  const {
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
    assignBadge,
    removeBadge,
    changeHistoryPage,
    changeAssignedBadgesPage,
    changeHistoryPageSize,
    changeAssignedBadgesPageSize,
    changeCreditTransactionsPage,
    changeCreditTransactionsPageSize,
  } = usePlayerDetail(player, badges, onUpdate);
  useToastMessage(error);

  return (
    <StaffModal open title="Perfil del jugador" onClose={onClose}>
      <div className={ui("staff-player-summary")}>
        <span className={ui("staff-avatar")} aria-hidden="true">{player.name.slice(0, 1).toUpperCase()}</span>
        <div>
          <h2>{player.name}</h2>
          <p>{player.user.email}</p>
          <p>{player.phoneNumber}</p>
        </div>
      </div>

      <div className={ui("staff-player-metrics", "grid-cols-3")}>
        <div><span className={ui("eyebrow")}>Sellos</span><strong>{player.currentStamps}/10</strong></div>
        <div><span className={ui("eyebrow")}>Tarjetas</span><strong>{player.completedCards}</strong></div>
        <div><span className={ui("eyebrow")}>Crédito</span><strong>{creditBalance === null ? "—" : formatCurrency(toCents(creditBalance))}</strong></div>
      </div>
      <section className={ui("staff-detail-section")}>
        <h3>Agregar sellos</h3>
        <form className={ui("staff-form")} onSubmit={addStamps}>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="stamp-count">Cantidad</Label>
            <Select id="stamp-count" onChange={(event) => setStampsToAdd(event.target.value)} value={stampsToAdd}>
              {Array.from({ length: Math.max(10 - player.currentStamps, 1) }, (_, index) => (
                <option key={index + 1} value={index + 1}>{index + 1}</option>
              ))}
            </Select>
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="stamp-notes">Nota opcional</Label>
            <TextInput id="stamp-notes" maxLength={1000} onChange={(event) => setNotes(event.target.value)} value={notes} />
          </div>
          <Button className={ui("staff-primary-button")} disabled={isSaving || player.currentStamps >= 10} type="submit">
            {isSaving ? "Guardando..." : "Agregar sellos"}
          </Button>
        </form>
      </section>

      <section className={ui("staff-detail-section")}>
        <h3>Administrar crédito</h3>
        <form className={ui("staff-form")} onSubmit={addCreditTransaction}>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="credit-transaction-type">Tipo de movimiento</Label>
            <Select
              id="credit-transaction-type"
              onChange={(event) => {
                const nextType = event.target.value as typeof creditType;
                setCreditType(nextType);
                if (nextType !== "PREORDER_PAYMENT") setPreorderId("");
              }}
              value={creditType}
            >
              {Object.entries(CREDIT_TRANSACTION_LABELS).map(([type, label]) => (
                <option key={type} value={type}>{label}</option>
              ))}
            </Select>
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="credit-transaction-amount">Importe (MXN)</Label>
            <TextInput
              id="credit-transaction-amount"
              inputMode="decimal"
              onChange={(event) => setCreditAmount(event.target.value)}
              placeholder="100.00 o -50.00"
              value={creditAmount}
            />
            <p className={ui("staff-description")}>Usa un importe positivo para abonar y uno negativo para descontar.</p>
          </div>
          {creditType === "PREORDER_PAYMENT" && (
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="credit-preorder-id">ID de preventa (opcional)</Label>
              <TextInput
                id="credit-preorder-id"
                onChange={(event) => setPreorderId(event.target.value)}
                placeholder="UUID de la preventa"
                value={preorderId}
              />
            </div>
          )}
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="credit-transaction-notes">Nota opcional</Label>
            <Textarea
              id="credit-transaction-notes"
              maxLength={4000}
              onChange={(event) => setCreditNotes(event.target.value)}
              rows={2}
              value={creditNotes}
            />
          </div>
          <Button className={ui("staff-primary-button")} disabled={isSaving} type="submit">
            {isSaving ? "Guardando..." : "Registrar movimiento"}
          </Button>
        </form>
      </section>

      <section className={ui("staff-detail-section")}>
        <h3>Historial de crédito</h3>
        {isLoadingCredit ? (
          <ScreenSkeleton rows={1} />
        ) : creditTransactions.length === 0 ? (
          <p className={ui("empty-copy")}>Sin movimientos de crédito</p>
        ) : (
          <ul className={ui("activity-list")}>
            {creditTransactions.map((transaction) => (
              <li className="items-start gap-4" key={transaction.id}>
                <span className="grid gap-1">
                  <strong>{CREDIT_TRANSACTION_LABELS[transaction.type]}</strong>
                  {transaction.notes && <small className="font-normal text-muted">{transaction.notes}</small>}
                  <small className="font-normal text-muted">
                    {new Intl.DateTimeFormat("es-MX", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(transaction.createdAt))}
                  </small>
                </span>
                <strong className={transaction.amount.startsWith("-") ? "text-ink" : "text-signal"}>
                  {formatCurrency(toCents(transaction.amount))}
                </strong>
              </li>
            ))}
          </ul>
        )}
        <PaginationControls
          currentPage={creditTransactionsOffset / creditTransactionsPageSize}
          onPageChange={changeCreditTransactionsPage}
          onPageSizeChange={changeCreditTransactionsPageSize}
          pageCount={Math.ceil(creditTransactionsTotal / creditTransactionsPageSize)}
          pageSize={creditTransactionsPageSize}
          startIndex={creditTransactionsOffset}
          totalItems={creditTransactionsTotal}
          visibleCount={creditTransactions.length}
        />
      </section>

      <section className={ui("staff-detail-section")}>
        <h3>Insignias</h3>
        <form className={ui("staff-inline-form")} onSubmit={assignBadge}>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="assign-badge">Asignar insignia</Label>
            <Select id="assign-badge" onChange={(event) => setBadgeId(event.target.value)} value={badgeId}>
              <option value="">Selecciona insignia</option>
              {availableBadges.map((badge) => <option key={badge.id} value={badge.id}>{badge.name}</option>)}
            </Select>
          </div>
          <Button className={ui("staff-primary-button")} disabled={!badgeId || isSaving} type="submit">Asignar</Button>
        </form>
        {assignedBadges.length === 0 ? (
          <p className={ui("empty-copy")}>Sin insignias asignadas</p>
        ) : (
          <div className={ui("staff-assigned-badges")}>
            {assignedBadges.map((item) => (
              <div className={ui("staff-assigned-badge")} key={item.id}>
                <span>{item.badge.name}</span>
                <Button className={ui("secondary-button")} color="light" onClick={() => void removeBadge(item)} size="xs">Retirar</Button>
              </div>
            ))}
          </div>
        )}
        <PaginationControls
          currentPage={assignedBadgesOffset / assignedBadgesPageSize}
          onPageChange={changeAssignedBadgesPage}
          onPageSizeChange={changeAssignedBadgesPageSize}
          pageCount={Math.ceil(assignedBadgesTotal / assignedBadgesPageSize)}
          pageSize={assignedBadgesPageSize}
          startIndex={assignedBadgesOffset}
          totalItems={assignedBadgesTotal}
          visibleCount={assignedBadges.length}
        />
      </section>

      <section className={ui("staff-detail-section")}>
        <h3>Historial de sellos</h3>
        {loading ? (
          <ScreenSkeleton rows={1} />
        ) : history.length === 0 ? (
          <p className={ui("empty-copy")}>Sin actividad</p>
        ) : (
          <ul className={ui("activity-list")}>
            {history.map((transaction) => (
              <li key={transaction.id}>
                <span>+{transaction.stampsAdded}{transaction.notes ? ` · ${transaction.notes}` : ""}</span>
                <span>{new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(new Date(transaction.createdAt))}</span>
              </li>
            ))}
          </ul>
        )}
        <PaginationControls
          currentPage={historyOffset / historyPageSize}
          onPageChange={changeHistoryPage}
          onPageSizeChange={changeHistoryPageSize}
          pageCount={Math.ceil(historyTotal / historyPageSize)}
          pageSize={historyPageSize}
          startIndex={historyOffset}
          totalItems={historyTotal}
          visibleCount={history.length}
        />
      </section>
    </StaffModal>
  );
}
