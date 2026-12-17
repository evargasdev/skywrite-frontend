"use client";

import { Badge, Button, Card, Label, TextInput } from "flowbite-react";
import { ScreenSkeleton } from "@/components/player/skeleton";
import { ScreenTitle } from "@/components/player/profile-screen";
import { StaffModal } from "./staff-modal";
import { useGames } from "@/hooks/staff/use-games";
import { ui } from "@/lib/ui";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { PaginationControls } from "@/components/shared/pagination-controls";

export function GamesScreen() {
  const {
    games,
    total,
    offset,
    pageSize,
    error,
    formError,
    isOpen,
    editing,
    name,
    slug,
    isSaving,
    busyGameId,
    setName,
    setSlug,
    openCreate,
    openEdit,
    closeForm,
    saveGame,
    toggleActive,
    deleteGame,
    changePage,
    changePageSize,
  } = useGames();
  useToastMessage(error);
  useToastMessage(formError);

  if (!games && !error) return <ScreenSkeleton rows={3} />;

  return (
    <div className={ui("screen-stack")}>
      <div className={ui("screen-heading-row")}>
        <ScreenTitle title="Juegos" />
        <Button className={ui("staff-primary-button")} onClick={openCreate}>
          Nuevo juego
        </Button>
      </div>
      {games?.length === 0 ? (
        <Card className={ui("empty-card", "xl:col-span-full")}>
          <p className={ui("empty-copy")}>Sin juegos</p>
        </Card>
      ) : (
        <div className={ui("record-list")}>
          {games?.map((game) => (
            <Card className={ui("staff-record-card")} key={game.id}>
              <div className={ui("staff-record-heading")}>
                <div>
                  <span className={ui("eyebrow")}>{game.slug}</span>
                  <h2>{game.name}</h2>
                </div>
                <Badge
                  className={ui("badge")}
                  color={game.isActive ? "success" : "gray"}
                >
                  {game.isActive ? "Activo" : "Inactivo"}
                </Badge>
              </div>
              <div className={ui("staff-card-actions")}>
                <Button
                  className={ui("secondary-button")}
                  color="light"
                  onClick={() => openEdit(game)}
                  size="xs"
                >
                  Editar
                </Button>
                <Button
                  color={game.isActive ? "warning" : "success"}
                  disabled={busyGameId === game.id}
                  onClick={() => void toggleActive(game)}
                  size="xs"
                >
                  {game.isActive ? "Desactivar" : "Activar"}
                </Button>
                <Button
                  color="failure"
                  disabled={busyGameId === game.id}
                  onClick={() => void deleteGame(game)}
                  size="xs"
                >
                  Eliminar
                </Button>
              </div>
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
        visibleCount={games?.length ?? 0}
      />

      <StaffModal
        open={isOpen}
        title={editing ? "Editar juego" : "Nuevo juego"}
        onClose={closeForm}
        footer={
          <>
            <Button
              className={ui("staff-primary-button")}
              disabled={isSaving}
              form="staff-game-form"
              type="submit"
            >
              {isSaving ? "Guardando..." : "Guardar"}
            </Button>
            <Button
              className={ui("secondary-button")}
              color="light"
              onClick={closeForm}
              type="button"
            >
              Cancelar
            </Button>
          </>
        }
      >
        <form
          className={ui("staff-form")}
          id="staff-game-form"
          onSubmit={saveGame}
        >
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="game-name">
              Nombre
            </Label>
            <TextInput
              id="game-name"
              maxLength={255}
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="game-slug">
              Identificador
            </Label>
            <TextInput
              id="game-slug"
              maxLength={255}
              onChange={(event) => setSlug(event.target.value)}
              value={slug}
            />
          </div>
        </form>
      </StaffModal>
    </div>
  );
}
