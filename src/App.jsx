import React, { useState, useEffect, useMemo, useCallback } from "react";
import Header from "./components/Header";
import CatalogFilters from "./components/CatalogFilters";
import ServiceCard from "./components/ServiceCard";
import ServiceDetailModal from "./components/ServiceDetailModal";
import { CatalogSkeletonGrid } from "./components/CatalogSkeleton";
import { fetchAwsServicesCatalog, ApiError } from "./services/awsApi";
import { useDebounce } from "./hooks/useDebounce";
import {
  getFreeTierCategory,
  normalizeSearchText,
} from "./utils/serviceFilters";
import { Info, AlertTriangle, RefreshCw } from "lucide-react";

export default function App() {
  const [awsData, setAwsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [error, setError] = useState(null);

  // Filtros
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 200);

  const [filters, setFilters] = useState({
    search: "",
    category: "All",
    certification: "All",
    freeTierCategory: "All",
    status: "All",
    scope: "All",
  });

  const [activeServiceDetails, setActiveServiceDetails] = useState(null);

  // Sincronizar debouncedSearch con filters.search
  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: debouncedSearch }));
  }, [debouncedSearch]);

  const loadData = useCallback(async (force = false) => {
    try {
      if (force) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const response = await fetchAwsServicesCatalog(force);
      setAwsData(response.data);
      setIsCached(response.fromCache);
    } catch (err) {
      console.error("Error al cargar servicios AWS:", err);
      setError(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const services = useMemo(() => awsData?.results || [], [awsData]);

  // Opciones de filtros
  const categoryOptions = useMemo(() => {
    return [...new Map(
      services.map((service) => [
        service.category?.slug,
        { name: service.category?.name, slug: service.category?.slug },
      ]).filter(([slug]) => Boolean(slug))
    ).values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [services]);

  const certificationOptions = useMemo(() => {
    return [...new Set(
      services.flatMap((service) => service.learning?.certifications || []),
    )].sort();
  }, [services]);

  const freeTierOptions = useMemo(() => {
    return [...new Set(services.map(getFreeTierCategory))].sort();
  }, [services]);

  const statusOptions = useMemo(() => {
    return [...new Set(services.map((s) => s.metadata?.status).filter(Boolean))].sort();
  }, [services]);

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.category !== "All" ||
    filters.certification !== "All" ||
    filters.freeTierCategory !== "All" ||
    filters.status !== "All" ||
    filters.scope !== "All"
  );

  const resetFilters = useCallback(() => {
    setSearchInput("");
    setFilters({
      search: "",
      category: "All",
      certification: "All",
      freeTierCategory: "All",
      status: "All",
      scope: "All",
    });
  }, []);

  // Filtrado optimizado
  const filteredServices = useMemo(() => {
    const { search, category, certification, freeTierCategory, status, scope } = filters;
    const normalizedSearch = normalizeSearchText(search);

    return services.filter((service) => {
      if (normalizedSearch) {
        const searchableText = normalizeSearchText(
          [
            service.name,
            service.slug,
            service.category?.name,
            service.details?.description,
            ...(service.details?.use_cases || []),
            ...(service.metadata?.tags || []),
          ]
            .filter(Boolean)
            .join(" ")
        );
        if (!searchableText.includes(normalizedSearch)) return false;
      }

      if (category !== "All" && service.category?.slug !== category && service.category?.name !== category) {
        return false;
      }

      if (certification !== "All" && !service.learning?.certifications?.includes(certification)) {
        return false;
      }

      if (freeTierCategory !== "All" && getFreeTierCategory(service) !== freeTierCategory) {
        return false;
      }

      if (status !== "All" && service.metadata?.status !== status) {
        return false;
      }

      if (scope !== "All" && service.details?.scope !== scope) {
        return false;
      }

      return true;
    });
  }, [filters, services]);

  return (
    <div className="bg-[#F8FAFC] min-h-screen text-gray-800 antialiased flex flex-col">
      {/* Header Desacoplado */}
      <Header
        info={awsData?.info}
        isCached={isCached}
        isRefreshing={isRefreshing}
        onRefresh={() => loadData(true)}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Banner de Error RFC 7807 o Red */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-red-900">
                  {error instanceof ApiError ? error.title : "Fallo de conexión con el catálogo"}
                </h3>
                <p className="text-xs text-red-700 mt-1">
                  {error.message || "No se pudo sincronizar con la API en producción. Verifica tu conexión."}
                </p>
                {error.invalidParams && (
                  <ul className="mt-2 text-xs text-red-600 list-disc list-inside">
                    {error.invalidParams.map((p, i) => (
                      <li key={i}>{p.name}: {p.reason}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadData(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        )}

        {/* Panel de Filtros */}
        <CatalogFilters
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          filters={filters}
          setFilters={setFilters}
          categoryOptions={categoryOptions}
          certificationOptions={certificationOptions}
          freeTierOptions={freeTierOptions}
          statusOptions={statusOptions}
          totalResults={services.length}
          filteredCount={filteredServices.length}
          onResetFilters={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Contenido / Grilla de Servicios */}
        <div className="mt-6">
          {loading ? (
            <CatalogSkeletonGrid count={6} />
          ) : filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <div
                  key={service.id || service.slug}
                  onClick={(e) => {
                    if (!e.target.closest("button") && !e.target.closest("a")) {
                      setActiveServiceDetails(service);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <ServiceCard service={service} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-xs">
              <Info className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-gray-800">
                No se encontraron servicios de AWS coincidentes
              </h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                Prueba buscando por palabras clave diferentes o limpia los filtros activos.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  Restablecer todos los filtros
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modal Accesible de Detalles */}
      {activeServiceDetails && (
        <ServiceDetailModal
          service={activeServiceDetails}
          onClose={() => setActiveServiceDetails(null)}
        />
      )}
    </div>
  );
}