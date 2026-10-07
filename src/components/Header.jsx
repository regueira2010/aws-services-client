import React from "react";
import { Layers, Tag, Calendar, RefreshCw, CheckCircle2 } from "lucide-react";

export default function Header({ info, isCached, isRefreshing, onRefresh }) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 py-3.5 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#1A56DB] text-white p-2.5 rounded-xl shadow-md shadow-blue-100 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              AWS Cloud Catalog & Icons
              <span className="hidden sm:inline-block text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                PROD
              </span>
            </h1>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
              <span className="flex items-center gap-1 font-mono">
                <Tag className="w-3 h-3 text-gray-400" /> v{info?.version || "1.0.0"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-gray-400" />
                Actualizado: {info?.updated_at ? new Date(info.updated_at).toLocaleDateString() : "Reciente"}
              </span>
              {isCached && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-medium" title="Datos validados por cabecera HTTP ETag">
                    <CheckCircle2 className="w-3 h-3 text-blue-500" /> ETag 304 Cache
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
            title="Sincronizar catálogo con el backend"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-blue-600" : "text-gray-500"}`} />
            <span>{isRefreshing ? "Actualizando..." : "Sincronizar"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
