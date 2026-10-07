import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  totalItems,
  startIndex,
  endIndex,
  compact = false,
}) {
  // Generar lista de números con elipsis (ej. [1, '...', 4, 5, 6, '...', 14])
  const paginationRange = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const delta = 1;
    const range = [];
    const left = currentPage - delta;
    const right = currentPage + delta + 1;
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= left && i < right)) {
        range.push(i);
      }
    }

    for (const i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push("...");
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  }, [currentPage, totalPages]);

  if (totalItems === 0) return null;

  // Modo compacto (para colocar arriba de la grilla de tarjetas)
  if (compact) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-500 py-2">
        <div>
          Mostrando{" "}
          <span className="font-semibold text-gray-900">
            {startIndex + 1} - {Math.min(endIndex, totalItems)}
          </span>{" "}
          de <span className="font-semibold text-gray-900">{totalItems}</span> servicios
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="items-per-page-top" className="text-gray-500">
            Mostrar:
          </label>
          <select
            id="items-per-page-top"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="bg-white border border-gray-200 text-gray-800 font-medium py-1 px-2.5 rounded-lg text-xs focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none cursor-pointer"
          >
            <option value={10}>10 por página</option>
            <option value={20}>20 por página</option>
            <option value={50}>50 por página</option>
          </select>
        </div>
      </div>
    );
  }

  // Barra de paginación completa (para colocar al final)
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
      {/* Selector de cantidad */}
      <div className="flex items-center gap-2 text-xs text-gray-600 order-2 sm:order-1">
        <label htmlFor="items-per-page-bottom" className="text-gray-500">
          Servicios por página:
        </label>
        <select
          id="items-per-page-bottom"
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          className="bg-gray-50 border border-gray-200 text-gray-800 font-semibold py-1.5 px-3 rounded-xl text-xs focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none cursor-pointer"
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>
      </div>

      {/* Botones de navegación numérica */}
      <nav aria-label="Navegación de páginas" className="flex items-center gap-1 order-1 sm:order-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Página anterior"
          className="inline-flex items-center justify-center p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          {paginationRange.map((page, index) => {
            if (page === "...") {
              return (
                <span key={`dots-${index}`} className="px-2 py-1 text-gray-400 text-xs">
                  ...
                </span>
              );
            }

            const isCurrent = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={isCurrent ? "page" : undefined}
                className={`min-w-[36px] h-9 px-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-[#1A56DB] text-white shadow-xs font-bold"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 border border-transparent"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
          aria-label="Página siguiente"
          className="inline-flex items-center justify-center p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
}
