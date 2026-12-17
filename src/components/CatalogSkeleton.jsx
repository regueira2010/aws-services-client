import React from "react";
import { Sparkles } from "lucide-react";

export function CatalogSkeletonGrid({ count = 6, slowLoad = false }) {
  return (
    <div className="space-y-6">
      {/* Mensaje sutil y amigable orientado a la experiencia de usuario */}
      <div className="flex items-center justify-center gap-2 text-xs font-medium text-gray-500 bg-white border border-gray-100 rounded-xl py-3 px-4 shadow-2xs max-w-md mx-auto">
        <Sparkles className="w-4 h-4 text-blue-500 animate-pulse shrink-0" />
        <span>
          {slowLoad
            ? "Conectando con el servicio, esto puede tardar unos segundos..."
            : "Cargando el catálogo de servicios de AWS..."}
        </span>
      </div>

      {/* Grilla de Skeletons con efecto pulso */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-gray-200/80 p-5 flex flex-col justify-between shadow-xs animate-pulse h-[360px]"
          >
            {/* Encabezado del Skeleton */}
            <div>
              <div className="flex items-start gap-4 mb-3">
                <div className="w-12 h-12 bg-gray-200/80 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-4 bg-blue-100/70 rounded-md w-24" />
                    <div className="h-4 bg-gray-100 rounded-md w-14" />
                  </div>
                  <div className="h-5 bg-gray-200 rounded-md w-3/4" />
                </div>
              </div>

              {/* Badges */}
              <div className="flex gap-2 mb-3">
                <div className="h-5 bg-gray-100 rounded-md w-16" />
                <div className="h-5 bg-emerald-50 rounded-md w-28" />
              </div>

              {/* Líneas descriptivas */}
              <div className="space-y-2 mb-4">
                <div className="h-3.5 bg-gray-100 rounded-md w-full" />
                <div className="h-3.5 bg-gray-100 rounded-md w-5/6" />
                <div className="h-3.5 bg-gray-100 rounded-md w-2/3" />
              </div>
            </div>

            {/* Footer del Skeleton */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <div className="h-4 bg-gray-100 rounded-md w-16" />
              <div className="h-8 bg-gray-100 rounded-xl w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
