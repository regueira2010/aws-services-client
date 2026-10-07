import React from "react";
import { Layers, Tag, Calendar, RefreshCw, CheckCircle2, BookOpen, ExternalLink } from "lucide-react";

export default function Header({ info, isCached, isRefreshing, onRefresh }) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="bg-[#1A56DB] text-white p-2 rounded-xl shadow-md shadow-blue-100 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                AWS Cloud Catalog
              </h1>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 uppercase">
                Prod API
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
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

        {/* Navbar Actions & External Docs */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <a
            href="https://aws-services-api.onrender.com/swagger-ui/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors"
            title="Explorar endpoints en Swagger UI interactivo"
          >
            <BookOpen className="w-3.5 h-3.5 text-gray-500" />
            <span>Swagger UI</span>
            <ExternalLink className="w-3 h-3 text-gray-400" />
          </a>

          <a
            href="https://aws.amazon.com/console/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors"
            title="Consola oficial de AWS"
          >
            <span>AWS Console</span>
            <ExternalLink className="w-3 h-3 text-gray-400" />
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-white bg-[#1A56DB] hover:bg-[#1A4BBD] active:scale-95 transition-all disabled:opacity-60 cursor-pointer shadow-xs ml-1"
            title="Validar cambios en el catálogo contra la API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-white" : "text-blue-100"}`} />
            <span>{isRefreshing ? "Sincronizando..." : "Sincronizar"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
