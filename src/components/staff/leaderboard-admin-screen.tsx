"use client";

import { Badge, Button, Card, Label, Select, TextInput } from "flowbite-react";
import { ScreenSkeleton } from "@/components/player/skeleton";
import { ScreenTitle } from "@/components/player/profile-screen";
import { PlayerSearch } from "./player-search";
import { StaffModal } from "./staff-modal";
import { ui } from "@/lib/ui";
import { useStaffLeaderboard } from "@/hooks/staff/use-leaderboard-admin";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { PaginationControls } from "@/components/shared/pagination-controls";

export function LeaderboardAdminScreen() {
  const {
    games,
    activeGames,
    gameId,
    season,
    seasons,
    offset,
    pageSize,
    entries,
    total,
    isLoading,
    error,
    isOpen,
    selectedPlayer,
    formGameId,
    formSeason,
    points,
    matchesPlayed,
    formError,
    isSaving,
    editing,
    setFormGameId,
    setFormSeason,
    setPoints,
    setMatchesPlayed,
    setSelectedPlayer,
    changeGame,
    changeSeason,
    changePage,
    changePageSize,
    openAddPoints,
    openEdit,
    closeForm,
    submit,
    getGameName,
  } = useStaffLeaderboard();
  useToastMessage(error);
  useToastMessage(formError);

  if (isLoading && entries.length === 0 && !error) return <ScreenSkeleton rows={4} />;

  return (
    <div className={ui("screen-stack")}>
      <div className={ui("screen-heading-row")}>
        <ScreenTitle title="Tabla de puntos" />
        <Button className={ui("staff-primary-button")} onClick={openAddPoints}>Sumar puntos</Button>
      </div>

      <Card className={ui("leaderboard-filter")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="staff-points-game">Juego</Label>
            <Select
              id="staff-points-game"
              onChange={(event) => changeGame(event.target.value)}
              value={gameId}
            >
              <option value="">Todos los juegos</option>
              {games.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.name}{game.isActive ? "" : " (inactivo)"}
                </option>
              ))}
            </Select>
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="staff-points-season">Temporada</Label>
            <Select
              disabled={!seasons.length}
              id="staff-points-season"
              onChange={(event) => changeSeason(event.target.value)}
              value={season}
            >
              <option value="">Todas las temporadas</option>
              {seasons.map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
          </div>
        </div>
      </Card>

      {entries.length === 0 && !isLoading ? (
        <Card className={ui("empty-card", "col-span-full")}><p className={ui("empty-copy")}>Sin resultados</p></Card>
      ) : (
        <div className={ui("record-list")}>
          {entries.map((entry) => (
            <Card className={ui("staff-record-card")} key={entry.id}>
              <div className={ui("staff-record-heading")}>
                <div className={ui("leaderboard-admin-player")}>
                  <Badge className={ui("badge")} color="gray">#{entry.position}</Badge>
                  <div>
                    <h2>{entry.profile.name}</h2>
                    <p>{getGameName(entry.gameId)} · {entry.season}</p>
                  </div>
                </div>
                <Button color="light" onClick={() => openEdit(entry)} size="xs">Editar</Button>
              </div>
              <div className={ui("leaderboard-admin-stats")}>
                <span><strong>{entry.points}</strong> puntos</span>
                <span><strong>{entry.matchesPlayed}</strong> partidas</span>
              </div>
            </Card>
          ))}
        </div>
      )}
      <PaginationControls
        currentPage={Math.floor(offset / pageSize)}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
        pageCount={Math.ceil(total / pageSize)}
        pageSize={pageSize}
        startIndex={offset}
        totalItems={total}
        visibleCount={entries.length}
      />

      <StaffModal
        open={isOpen}
        title={editing ? "Editar total del jugador" : "Registrar puntos"}
        onClose={closeForm}
        footer={
          <>
            <Button className={ui("staff-primary-button")} disabled={isSaving} form="staff-points-form" type="submit">
              {isSaving ? "Guardando..." : editing ? "Guardar total" : "Sumar puntos"}
            </Button>
            <Button className={ui("secondary-button")} color="light" onClick={closeForm} type="button">Cancelar</Button>
          </>
        }
      >
        <form className={ui("staff-form")} id="staff-points-form" onSubmit={submit}>
          {!editing && (
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="points-player">Jugador</Label>
              <PlayerSearch
                id="points-player"
                onChange={setSelectedPlayer}
                value={selectedPlayer}
              />
            </div>
          )}
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="points-game">Juego</Label>
            <Select id="points-game" onChange={(event) => setFormGameId(event.target.value)} value={formGameId}>
              <option value="">Selecciona un juego</option>
              {(editing
                ? games.filter((game) => game.isActive || game.id === editing.gameId)
                : activeGames
              ).map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
            </Select>
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="points-season">Temporada</Label>
            <TextInput id="points-season" maxLength={50} onChange={(event) => setFormSeason(event.target.value)} placeholder="Temporada" value={formSeason} />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="points-value">{editing ? "Puntos totales" : "Puntos a sumar"}</Label>
            <TextInput id="points-value" min={0} onChange={(event) => setPoints(event.target.value)} type="number" value={points} />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="points-matches">{editing ? "Partidas totales" : "Partidas a sumar"}</Label>
            <TextInput id="points-matches" min={0} onChange={(event) => setMatchesPlayed(event.target.value)} type="number" value={matchesPlayed} />
          </div>
        </form>
      </StaffModal>
    </div>
  );
}
