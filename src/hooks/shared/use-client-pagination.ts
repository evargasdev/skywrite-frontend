"use client";

import { useMemo, useState } from "react";

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [5, 10, 25, 30, 50, 100] as const;

export function useClientPagination<T>(
  items: T[],
  pageSize = DEFAULT_PAGE_SIZE,
) {
  const [pageState, setPageState] = useState({ items, page: 0 });
  const page = pageState.items === items ? pageState.page : 0;
  const setPage = (nextPage: number) => setPageState({ items, page: nextPage });

  const pageCount = Math.ceil(items.length / pageSize);
  const currentPage = Math.min(page, Math.max(pageCount - 1, 0));
  const pageItems = useMemo(
    () => items.slice(currentPage * pageSize, (currentPage + 1) * pageSize),
    [currentPage, items, pageSize],
  );

  return {
    pageItems,
    pageCount,
    currentPage,
    startIndex: currentPage * pageSize,
    pageSize,
    setPage,
  };
}
