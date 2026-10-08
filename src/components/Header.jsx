import React from "react";
import { Layers, Tag, Calendar, RefreshCw, CheckCircle2, BookOpen, ExternalLink, Server } from "lucide-react";
import { API_ENVIRONMENTS } from "../services/awsApi";

export default function Header({
  info,
  isCached,
  isRefreshing,
  onRefresh,
  currentEnv,
  onSwitchEnv,
}) {
  const activeEnvConfig = API_ENVIRONMENTS[currentEnv] || API_ENVIRONMENTS.prod;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand / Logo + Flags de Entorno */}
        <div className="flex items-center gap-3">
          <div className="bg-[#232F3E] text-white p-2 rounded-xl shadow-md shadow-gray-200 flex items-center justify-center shrink-0 border border-gray-700">
            <Layers className="w-5 h-5 text-[#FF9900]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                AWS Cloud Catalog
              </h1>

              {/* Bandera / Badge Dinámico del Origen de Datos */}
              <div
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors ${
                  currentEnv === "prod"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-purple-50 text-purple-800 border-purple-200"
                }`}
                title={`Consumiendo desde: ${activeEnvConfig.url}`}
              >
                <span>{activeEnvConfig.flag}</span>
                <span>{activeEnvConfig.badge}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5 flex-wrap">
              <span className="flex items-center gap-1 font-mono">
                <Tag className="w-3 h-3 text-gray-400" /> v{info?.version || "1.0.0"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-gray-400" />
                {info?.updated_at ? new Date(info.updated_at).toLocaleDateString() : "Reciente"}
              </span>
              {isCached && (
                <>
                  <span>•</span>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-medium"
                    title="Catálogo validado con cabecera HTTP ETag (304 Not Modified)"
                  >
                    <CheckCircle2 className="w-3 h-3 text-blue-500" /> ETag 304 Cache
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Switch de Backend + Acciones */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          {/* Switch de Selección de Backend (Botones Prod / Local) */}
          <div className="inline-flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200/80">
            <button
              type="button"
              onClick={() => onSwitchEnv("prod")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentEnv === "prod"
                  ? "bg-white text-emerald-800 shadow-2xs border border-gray-200/60"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              title="Consumir API en Producción (Render Cloud)"
            >
              <span>☁️</span>
              <span>Producción</span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchEnv("local")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentEnv === "local"
                  ? "bg-white text-purple-800 shadow-2xs border border-gray-200/60"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              title="Consumir API en Servidor Local (localhost:8080)"
            >
              <span>💻</span>
              <span>Local :8080</span>
            </button>
          </div>

          <a
            href={`${activeEnvConfig.url}/swagger-ui/index.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors"
            title="Explorar endpoints en Swagger UI"
          >
            <BookOpen className="w-3.5 h-3.5 text-gray-500" />
            <span className="hidden sm:inline">Swagger</span>
            <ExternalLink className="w-3 h-3 text-gray-400" />
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-white bg-[#1A56DB] hover:bg-[#1A4BBD] active:scale-95 transition-all disabled:opacity-60 cursor-pointer shadow-xs"
            title="Refrescar catálogo"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-white" : "text-blue-100"}`} />
            <span className="hidden sm:inline">{isRefreshing ? "Sincronizando..." : "Sincronizar"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
