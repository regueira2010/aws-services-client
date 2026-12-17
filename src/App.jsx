import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from "react";
import Header from "./components/Header";
import CatalogFilters from "./components/CatalogFilters";
import ServiceCard from "./components/ServiceCard";
import Pagination from "./components/Pagination";
import Footer from "./components/Footer";
import LegalNoticeBanner from "./components/LegalNoticeBanner";
import AboutLegalModal from "./components/AboutLegalModal";
import { CatalogSkeletonGrid } from "./components/CatalogSkeleton";

const ServiceDetailModal = lazy(() => import("./components/ServiceDetailModal"));
import {
  fetchAwsServicesCatalog,
  getActiveEnvironment,
  setActiveEnvironment,
  API_ENVIRONMENTS,
  ApiError,
} from "./services/awsApi";
import { useDebounce } from "./hooks/useDebounce";
import { getFreeTierCategory, normalizeSearchText } from "./utils/serviceFilters";
import { Info, AlertTriangle, RefreshCw } from "lucide-react";

const STORAGE_PAGE_SIZE_KEY = "aws_catalog_items_per_page";

export default function App() {
  const [currentEnv, setCurrentEnv] = useState(() => getActiveEnvironment());
  const [awsData, setAwsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [isStale, setIsStale] = useState(false);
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

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem(STORAGE_PAGE_SIZE_KEY);
    return saved ? Number(saved) : 20;
  });

  const [activeServiceDetails, setActiveServiceDetails] = useState(null);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);

  // Guardar preferencia de tamaño de página
  const handleItemsPerPageChange = (size) => {
    setItemsPerPage(size);
    setCurrentPage(1);
    localStorage.setItem(STORAGE_PAGE_SIZE_KEY, size.toString());
  };

  // Sincronizar debouncedSearch con filters.search y reiniciar a página 1
  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: debouncedSearch }));
    setCurrentPage(1);
  }, [debouncedSearch]);

  const loadData = useCallback(async (env = currentEnv, force = false) => {
    let slowTimer = null;
    try {
      if (force) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
        setSlowLoad(false);
        slowTimer = setTimeout(() => setSlowLoad(true), 4000);
      }
      setError(null);

      const response = await fetchAwsServicesCatalog(env, force, {
        onRetry: () => setSlowLoad(true),
      });
      setAwsData(response.data);
      setIsCached(response.fromCache);
      setIsStale(Boolean(response.stale));
    } catch (err) {
      console.error(`Error al cargar servicios AWS (${env}):`, err);
      setError(err);
      setAwsData(null);
      setIsStale(false);
    } finally {
      if (slowTimer) clearTimeout(slowTimer);
      setLoading(false);
      setSlowLoad(false);
      setIsRefreshing(false);
    }
  }, [currentEnv]);

  useEffect(() => {
    loadData(currentEnv, false);
  }, [currentEnv, loadData]);

  // Cambiar entre Backend Producción y Local
  const handleSwitchEnv = (newEnv) => {
    if (newEnv !== currentEnv) {
      setCurrentEnv(newEnv);
      setActiveEnvironment(newEnv);
      setCurrentPage(1);
    }
  };

  const services = useMemo(() => awsData?.results || [], [awsData]);

  // Opciones de filtros con conteos basados en la API
  const categoryOptions = useMemo(() => {
    const map = new Map();
    services.forEach((service) => {
      const slug = service.category?.slug;
      const name = service.category?.name;
      if (slug && name) {
        if (!map.has(slug)) {
          map.set(slug, { name, slug, count: 0 });
        }
        map.get(slug).count += 1;
      }
    });
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [services]);

  const certificationOptions = useMemo(() => {
    const map = new Map();
    services.forEach((service) => {
      (service.learning?.certifications || []).forEach((cert) => {
        map.set(cert, (map.get(cert) || 0) + 1);
      });
    });
    return [...map.entries()]
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [services]);

  const freeTierOptions = useMemo(() => {
    const map = new Map();
    services.forEach((service) => {
      const category = getFreeTierCategory(service);
      map.set(category, (map.get(category) || 0) + 1);
    });
    return [...map.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }, [services]);

  const statusOptions = useMemo(() => {
    const map = new Map();
    services.forEach((service) => {
      const st = service.metadata?.status;
      if (st) {
        map.set(st, (map.get(st) || 0) + 1);
      }
    });
    return [...map.entries()]
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => a.status.localeCompare(b.status));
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
    setCurrentPage(1);
  }, []);

  // Filtrado reactivo en memoria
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

  // Cálculos de Paginación
  const totalPages = Math.ceil(filteredServices.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedServices = useMemo(() => {
    return filteredServices.slice(startIndex, endIndex);
  }, [filteredServices, startIndex, endIndex]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  const activeEnvConfig = API_ENVIRONMENTS[currentEnv] || API_ENVIRONMENTS.prod;

  return (
    <div className="bg-[#F8FAFC] min-h-screen text-gray-800 antialiased flex flex-col justify-between">
      {/* Banner de Aviso Legal y Educativo (Persistente/Descartable) */}
      <LegalNoticeBanner onOpenLegalModal={() => setIsLegalModalOpen(true)} />

      {/* Navbar Superior con Switch de Entorno y Banderas */}
      <Header
        info={awsData?.info}
        isCached={isCached}
        isRefreshing={isRefreshing}
        onRefresh={() => loadData(currentEnv, true)}
        currentEnv={currentEnv}
        onSwitchEnv={handleSwitchEnv}
      />

      {/* Contenedor Principal */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Banner de Error RFC 7807 o Servidor Apagado */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-red-900">
                  {error instanceof ApiError ? error.title : "Fallo de conexión con el origen de datos"}
                </h3>
                <p className="text-xs text-red-700 mt-1">
                  {error.message || `No se pudo conectar a ${activeEnvConfig.url}.`}
                </p>
                {currentEnv === "local" && (
                  <p className="text-xs text-purple-700 mt-2 font-medium">
                    💡 Asegúrate de tener tu backend local corriendo en <code>http://localhost:8080</code> o cambia a modo ☁️ Producción con el switch superior.
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadData(currentEnv, true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        )}

        {/* Aviso sutil si se muestra caché local por fallo temporal */}
        {isStale && !error && (
          <div className="mb-4 bg-amber-50 border border-amber-200/80 px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-800">
            <span>Mostrando una copia guardada temporalmente mientras se restablece la conexión.</span>
            <button
              type="button"
              onClick={() => loadData(currentEnv, true)}
              className="font-semibold underline hover:text-amber-950 shrink-0 cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Panel de Filtros */}
        <CatalogFilters
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          filters={filters}
          setFilters={(update) => {
            setFilters(update);
            setCurrentPage(1);
          }}
          categoryOptions={categoryOptions}
          certificationOptions={certificationOptions}
          freeTierOptions={freeTierOptions}
          statusOptions={statusOptions}
          totalResults={services.length}
          filteredCount={filteredServices.length}
          onResetFilters={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Barra superior compacta de paginación */}
        {!loading && filteredServices.length > 0 && (
          <div className="mt-6 mb-3">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              totalItems={filteredServices.length}
              startIndex={startIndex}
              endIndex={endIndex}
              compact={true}
            />
          </div>
        )}

        {/* Grilla de Servicios */}
        <div className="mt-3">
          {loading ? (
            <CatalogSkeletonGrid count={itemsPerPage > 20 ? 12 : itemsPerPage} slowLoad={slowLoad} />
          ) : filteredServices.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedServices.map((service) => (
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

              {/* Barra de Paginación Completa Inferior */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
                onItemsPerPageChange={handleItemsPerPageChange}
                totalItems={filteredServices.length}
                startIndex={startIndex}
                endIndex={endIndex}
                compact={false}
              />
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-xs">
              <Info className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-gray-800">
                No se encontraron servicios coincidentes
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

      {/* Footer con Atribución Legal Obligatoria */}
      <Footer
        totalServices={services.length}
        version={awsData?.info?.version}
        onOpenLegalModal={() => setIsLegalModalOpen(true)}
      />

      {/* Modal Accesible de Detalles con Lazy Loading */}
      {activeServiceDetails && (
        <Suspense fallback={null}>
          <ServiceDetailModal
            service={activeServiceDetails}
            onClose={() => setActiveServiceDetails(null)}
          />
        </Suspense>
      )}

      {/* Modal Completo: Acerca de, Licencia MIT y Descargo Legal */}
      <AboutLegalModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
      />
    </div>
  );
}