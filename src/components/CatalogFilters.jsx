import React from "react";
import { Search, X, RotateCcw } from "lucide-react";
import { formatCertification } from "../utils/serviceFilters";

export default function CatalogFilters({
  searchInput,
  setSearchInput,
  filters,
  setFilters,
  categoryOptions,
  certificationOptions,
  freeTierOptions,
  statusOptions,
  totalResults,
  filteredCount,
  onResetFilters,
  hasActiveFilters,
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-4 h-4 text-blue-600" />
        <h2 className="text-sm font-bold text-gray-900">Filtrar catálogo</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Búsqueda instantánea con Debounce */}
        <div className="relative sm:col-span-2 lg:col-span-1">
          <label htmlFor="search-service" className="sr-only">
            Buscar por nombre o slug
          </label>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            id="search-service"
            type="text"
            placeholder="Buscar por nombre, slug, tags..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-gray-50 text-sm text-gray-800 pl-9 pr-9 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Borrar búsqueda"
              onClick={() => {
                setSearchInput("");
                setFilters((prev) => ({ ...prev, search: "" }));
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-0.5 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtro de Categoría */}
        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Categoría
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
            className="w-full bg-gray-50 text-sm text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
          >
            <option value="All">Todas las categorías</option>
            {categoryOptions.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de Certificación */}
        <div>
          <label htmlFor="filter-cert" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Certificación AWS
          </label>
          <select
            id="filter-cert"
            value={filters.certification}
            onChange={(e) => setFilters((prev) => ({ ...prev, certification: e.target.value }))}
            className="w-full bg-gray-50 text-sm text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
          >
            <option value="All">Todas las certificaciones</option>
            {certificationOptions.map((cert) => (
              <option key={cert} value={cert}>
                {formatCertification(cert)}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de Capa Gratuita */}
        <div>
          <label htmlFor="filter-free-tier" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Capa gratuita
          </label>
          <select
            id="filter-free-tier"
            value={filters.freeTierCategory}
            onChange={(e) => setFilters((prev) => ({ ...prev, freeTierCategory: e.target.value }))}
            className="w-full bg-gray-50 text-sm text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
          >
            <option value="All">Todas las ofertas</option>
            {freeTierOptions.map((ft) => (
              <option key={ft} value={ft}>
                {ft}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de Estado */}
        <div>
          <label htmlFor="filter-status" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Estado del servicio
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
            className="w-full bg-gray-50 text-sm text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
          >
            <option value="All">Todos los estados</option>
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st === "active" ? "Activo" : st === "deprecated" ? "Deprecado / Sunset" : st}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de Alcance */}
        <div>
          <label htmlFor="filter-scope" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Alcance geográfico
          </label>
          <select
            id="filter-scope"
            value={filters.scope}
            onChange={(e) => setFilters((prev) => ({ ...prev, scope: e.target.value }))}
            className="w-full bg-gray-50 text-sm text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
          >
            <option value="All">Todos los alcances</option>
            <option value="regional">Regional</option>
            <option value="global">Global</option>
          </select>
        </div>
      </div>

      {/* Barra de Resultados y Reseteo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          Mostrando <span className="font-bold text-gray-900">{filteredCount}</span> de{" "}
          <span className="font-bold text-gray-900">{totalResults}</span> servicios oficiales
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
