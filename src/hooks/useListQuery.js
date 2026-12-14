"use client";

import { useCallback, useMemo, useState } from "react";

/**
 * Estado compartido de búsqueda, filtro por estado y paginación para las
 * listas del administrador. No conoce la forma de los datos: recibe dos
 * accesores (`text` para buscar y `active` para el filtro activos/inactivos).
 */
export default function useListQuery(
  items,
  { pageSize = 10, text, active, initialStatus = "all" } = {}
) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (items || []).filter((item) => {
      if (active) {
        if (status === "active" && !active(item)) return false;
        if (status === "inactive" && active(item)) return false;
      }
      if (!term) return true;
      return String((text ? text(item) : "") || "")
        .toLowerCase()
        .includes(term);
    });
  }, [items, query, status, text, active]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(
    () => filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filtered, currentPage, pageSize]
  );

  const onSearch = useCallback((value) => {
    setQuery(value);
    setPage(1);
  }, []);

  const onStatus = useCallback((value) => {
    setStatus(value);
    setPage(1);
  }, []);

  const reset = useCallback(() => {
    setQuery("");
    setStatus(initialStatus);
    setPage(1);
  }, [initialStatus]);

  return {
    query,
    status,
    page: currentPage,
    totalPages,
    filtered,
    paged,
    onSearch,
    onStatus,
    setPage,
    reset,
  };
}
