"use client";

import { Spinner, TextInput } from "flowbite-react";
import type { StaffPlayer } from "./types";
import { usePlayerSearch } from "@/hooks/staff/use-player-search";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";
import { PaginationControls } from "@/components/shared/pagination-controls";

export function PlayerSearch({
  id,
  value,
  onChange,
  placeholder = "Buscar por nombre, correo o teléfono",
}: {
  id: string;
  value: StaffPlayer | null;
  onChange: (player: StaffPlayer | null) => void;
  placeholder?: string;
}) {
  const {
    query,
    results,
    isLoading,
    error,
    changeQuery,
    selectPlayer,
    clearSelection,
  } = usePlayerSearch(value, onChange);
  useToastMessage(error);

  return (
    <div className={ui("player-search")}>
      <TextInput
        autoComplete="off"
        id={id}
        onChange={(event) => changeQuery(event.target.value)}
        placeholder={placeholder}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={results.length > 0}
        value={query}
      />
      {results.length > 0 && (
        <ul
          className={ui("player-search-results")}
          role="listbox"
          aria-label="Resultados de jugadores"
        >
          {results.map((player) => (
            <li key={player.id}>
              <button
                onClick={() => selectPlayer(player)}
                role="option"
                aria-selected="false"
                type="button"
              >
                <strong>{player.name}</strong>
                <span>{player.user.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!isLoading &&
        !error &&
        !value &&
        query.trim().length >= 2 &&
        results.length === 0 && (
          <p className={ui("player-search-empty")}>Sin resultados</p>
        )}
      {value && (
        <button
          className={ui("clear-player-button")}
          onClick={clearSelection}
          type="button"
        >
          Cambiar jugador
        </button>
      )}
    </div>
  );
}
