import React, { useState } from "react";
import { Search, X, RotateCcw, SlidersHorizontal, ChevronDown } from "lucide-react";
import { formatCertification } from "../utils/serviceFilters";

// Slugs reales provistos por el endpoint de la API
const POPULAR_CATEGORIES = [
  { name: "IA y ML", slug: "inteligencia-artificial" },
  { name: "Computación", slug: "computacion" },
  { name: "Seguridad", slug: "seguridad-identidad-y-conformidad" },
  { name: "Bases de Datos", slug: "bases-de-datos" },
  { name: "Almacenamiento", slug: "almacenamiento" },
  { name: "Redes", slug: "redes-y-entrega-de-contenido" },
  { name: "Contenedores", slug: "contenedores" },
];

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
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleQuickCategory = (slug) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === slug ? "All" : slug,
    }));
  };

  const removeFilter = (key) => {
    if (key === "search") {
      setSearchInput("");
      setFilters((prev) => ({ ...prev, search: "" }));
    } else {
      setFilters((prev) => ({ ...prev, [key]: "All" }));
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
      {/* Fila Principal: Buscador y Acceso a Filtros Avanzados */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Input de Búsqueda con debounce */}
        <div className="relative flex-1">
          <label htmlFor="search-service" className="sr-only">
            Buscar servicio de AWS
          </label>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            id="search-service"
            type="text"
            placeholder="Buscar por nombre, slug, tags o casos de uso (ej. S3, Serverless, Dynamo)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-gray-50 text-sm text-gray-800 pl-10 pr-9 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-400"
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Borrar búsqueda"
              onClick={() => removeFilter("search")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Botón para alternar filtros avanzados */}
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
            showAdvanced || filters.status !== "All" || filters.scope !== "All"
              ? "bg-blue-50 border-blue-200 text-blue-700"
              : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filtros avanzados</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Chips de Categorías Populares (Quick Filters) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
          Rápidos:
        </span>
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, category: "All" }))}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 transition-colors cursor-pointer ${
            filters.category === "All"
              ? "bg-gray-900 text-white font-semibold"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Todos
        </button>
        {POPULAR_CATEGORIES.map((cat) => {
          const isSelected = filters.category === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleQuickCategory(cat.slug)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? "bg-blue-600 text-white font-semibold shadow-2xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Selectores de Filtros Esenciales con Conteos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        {/* Categoría */}
        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Categoría del catálogo
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
            className="w-full bg-gray-50 text-xs text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer font-medium"
          >
            <option value="All">Todas las categorías ({totalResults})</option>
            {categoryOptions.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name} ({cat.count})
              </option>
            ))}
          </select>
        </div>

        {/* Certificación AWS */}
        <div>
          <label htmlFor="filter-cert" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Certificación AWS
          </label>
          <select
            id="filter-cert"
            value={filters.certification}
            onChange={(e) => setFilters((prev) => ({ ...prev, certification: e.target.value }))}
            className="w-full bg-gray-50 text-xs text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer font-medium"
          >
            <option value="All">Todas las certificaciones</option>
            {certificationOptions.map((cert) => (
              <option key={cert.code} value={cert.code}>
                {formatCertification(cert.code)} ({cert.count})
              </option>
            ))}
          </select>
        </div>

        {/* Capa Gratuita */}
        <div>
          <label htmlFor="filter-free-tier" className="block text-xs font-semibold text-gray-700 mb-1.5">
            Modalidad Capa Gratuita
          </label>
          <select
            id="filter-free-tier"
            value={filters.freeTierCategory}
            onChange={(e) => setFilters((prev) => ({ ...prev, freeTierCategory: e.target.value }))}
            className="w-full bg-gray-50 text-xs text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer font-medium"
          >
            <option value="All">Todas las ofertas</option>
            {freeTierOptions.map((ft) => (
              <option key={ft.category} value={ft.category}>
                {ft.category} ({ft.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filtros Avanzados (Colapsables) */}
      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-gray-100 animate-fade-in">
          <div>
            <label htmlFor="filter-status" className="block text-xs font-semibold text-gray-700 mb-1.5">
              Estado del servicio
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full bg-gray-50 text-xs text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer font-medium"
            >
              <option value="All">Todos los estados</option>
              {statusOptions.map((st) => (
                <option key={st.status} value={st.status}>
                  {st.status === "active" ? "Activo en catálogo" : st.status === "deprecated" ? "Deprecado / Sunset" : st.status} ({st.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-scope" className="block text-xs font-semibold text-gray-700 mb-1.5">
              Alcance arquitectónico
            </label>
            <select
              id="filter-scope"
              value={filters.scope}
              onChange={(e) => setFilters((prev) => ({ ...prev, scope: e.target.value }))}
              className="w-full bg-gray-50 text-xs text-gray-700 py-2.5 px-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer font-medium"
            >
              <option value="All">Todos los alcances</option>
              <option value="regional">Regional (Multi-AZ)</option>
              <option value="global">Global (Edge / Route 53 / CloudFront)</option>
            </select>
          </div>
        </div>
      )}

      {/* Badges de Filtros Activos con borrado rápido */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100 text-xs">
          <span className="text-[11px] font-semibold text-gray-400">Activos:</span>

          {filters.search && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium">
              Texto: "{filters.search}"
              <button type="button" onClick={() => removeFilter("search")} className="hover:text-blue-900 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.category !== "All" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium">
              Categoría: {categoryOptions.find((c) => c.slug === filters.category)?.name || filters.category}
              <button type="button" onClick={() => removeFilter("category")} className="hover:text-blue-900 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.certification !== "All" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
              Cert: {formatCertification(filters.certification)}
              <button type="button" onClick={() => removeFilter("certification")} className="hover:text-emerald-900 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.freeTierCategory !== "All" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-medium">
              Oferta: {filters.freeTierCategory}
              <button type="button" onClick={() => removeFilter("freeTierCategory")} className="hover:text-purple-900 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.status !== "All" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium">
              Estado: {filters.status === "active" ? "Activo" : "Deprecado"}
              <button type="button" onClick={() => removeFilter("status")} className="hover:text-amber-900 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.scope !== "All" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 border border-gray-200 text-xs font-medium">
              Alcance: {filters.scope}
              <button type="button" onClick={() => removeFilter("scope")} className="hover:text-gray-900 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-800 ml-auto transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Limpiar todos ({filteredCount})
          </button>
        </div>
      )}
    </div>
  );
}
