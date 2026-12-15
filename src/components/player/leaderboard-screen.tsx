"use client";

import { Card, Select } from "flowbite-react";
import { ScreenSkeleton } from "./skeleton";
import { ScreenTitle } from "./profile-screen";
import { usePlayerLeaderboard } from "@/hooks/player/use-leaderboard";
import { ui } from "@/lib/ui";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { PaginationControls } from "@/components/shared/pagination-controls";

export function LeaderboardScreen() {
  const {
    activeGames,
    gameId,
    season,
    seasons,
    offset,
    pageSize,
    entries,
    total,
    error,
    gamesError,
    isLoading,
    changeGame,
    changeSeason,
    changePage,
    changePageSize,
    getGameName,
  } = usePlayerLeaderboard();
  useToastMessage(gamesError);
  useToastMessage(error);

  if (isLoading && entries.length === 0) return <ScreenSkeleton rows={4} />;

  return (
    <div className={ui("screen-stack")}>
      <ScreenTitle title="Tabla de Puntos" />

      <Card className={ui("leaderboard-filter")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={ui("form-field")}>
            <label htmlFor="leaderboard-game">Juego</label>
            <Select
              id="leaderboard-game"
              onChange={(event) => changeGame(event.target.value)}
              value={gameId}
            >
              <option value="">Todos los juegos</option>
              {activeGames.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.name}
                </option>
              ))}
            </Select>
          </div>
          <div className={ui("form-field")}>
            <label htmlFor="leaderboard-season">Temporada</label>
            <Select
              disabled={seasons.length === 0}
              id="leaderboard-season"
              onChange={(event) => changeSeason(event.target.value)}
              value={season}
            >
              <option value="">Todas las temporadas</option>
              {seasons.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className={ui("screen-skeleton")} aria-busy="true">
          <ScreenSkeleton rows={3} />
        </div>
      ) : entries.length === 0 ? (
        <Card className={ui("empty-card")}>
          <p className={ui("empty-copy")}>Sin resultados</p>
        </Card>
      ) : (
        <div className={ui("leaderboard-list")}>
          {entries.map((entry) => (
            <Card className={ui("section-card")} key={entry.id}>
              <div className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[2px] border border-[#ffd1b2] bg-signal-soft font-mono text-sm font-semibold text-signal">
                  {entry.position}
                </span>
                <div className="grid min-w-0 flex-1 gap-1">
                  <strong className="truncate text-sm font-semibold text-ink">
                    {entry.profile.name}
                  </strong>
                  <span className="truncate text-xs text-muted">
                    {getGameName(entry.gameId)} · {entry.season}
                  </span>
                </div>
                <div className="grid shrink-0 justify-items-end">
                  <strong className="text-base font-bold text-ink">
                    {entry.points}
                  </strong>
                  <span className="text-xs text-muted">puntos</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      {!isLoading && entries.length > 0 && (
        <PaginationControls
          currentPage={offset / pageSize}
          onPageChange={changePage}
          onPageSizeChange={changePageSize}
          pageCount={Math.ceil(total / pageSize)}
          pageSize={pageSize}
          startIndex={offset}
          totalItems={total}
          visibleCount={entries.length}
        />
      )}
      {!isLoading && entries.length === 0 && (
        <PaginationControls
          currentPage={0}
          onPageChange={changePage}
          onPageSizeChange={changePageSize}
          pageCount={0}
          pageSize={pageSize}
          startIndex={0}
          totalItems={total}
          visibleCount={0}
        />
      )}
    </div>
  );
}
