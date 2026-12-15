"use client";

import { Button, Select } from "flowbite-react";
import { ui } from "@/lib/ui";
import { PAGE_SIZE_OPTIONS } from "@/hooks/shared/use-client-pagination";

export function PaginationControls({
  currentPage,
  pageCount,
  totalItems,
  startIndex,
  visibleCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  currentPage: number;
  pageCount: number;
  totalItems: number;
  startIndex: number;
  visibleCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  const rangeStart = totalItems === 0 ? 1 : startIndex + 1;
  const rangeEnd =
    totalItems === 0
      ? pageSize
      : Math.min(startIndex + visibleCount, totalItems);

  return (
    <nav className={ui("staff-pagination")} aria-label="Paginación">
      <label className="flex items-center gap-2 text-sm">
        <span>Elementos por página:</span>
        <Select
          aria-label="Elementos por página"
          className="w-20"
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          sizing="sm"
          value={pageSize}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </Select>
      </label>

      <div>
        <Button
          className={ui("secondary-button")}
          color="light"
          aria-label="Página anterior"
          disabled={currentPage === 0 || pageCount <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          size="sm"
        >
          <span aria-hidden="true">←</span>
        </Button>
        <span>
          {pageCount === 0
            ? "0 de 0"
            : `${currentPage + 1} de ${pageCount}`}
        </span>
        <Button
          className={ui("secondary-button")}
          color="light"
          aria-label="Página siguiente"
          disabled={currentPage + 1 >= pageCount}
          onClick={() => onPageChange(currentPage + 1)}
          size="sm"
        >
          <span aria-hidden="true">→</span>
        </Button>
      </div>
    </nav>
  );
}
