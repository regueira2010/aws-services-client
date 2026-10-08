import React from 'react';
import { ExternalLink, ChevronRight } from 'lucide-react';
import { getFreeTierCategory } from '../utils/serviceFilters';

function getFreeTierBadgeClass(category) {
  if (category === 'Gratis de por vida') return 'text-emerald-700 bg-emerald-50 border-emerald-200/70';
  if (category === 'Gratis con límite mensual permanente') return 'text-blue-700 bg-blue-50 border-blue-200/70';
  if (category === 'Gratis con límite mensual por 12 meses') return 'text-amber-700 bg-amber-50 border-amber-200/70';
  if (category === 'Prueba gratuita') return 'text-purple-700 bg-purple-50 border-purple-200/70';
  return 'text-slate-600 bg-slate-50 border-slate-200';
}

export default function ServiceCard({ service }) {
  const certifications = service.learning?.certifications || [];
  const visibleCerts = certifications.slice(0, 2);
  const remainingCertsCount = certifications.length - visibleCerts.length;
  const isDeprecated = service.metadata?.status === 'deprecated';
  const freeTierCategory = getFreeTierCategory(service);

  // Priorizar documentation_url de la API con fallback seguro
  const rawDocUrl = service.details?.documentation_url || service.details?.aws_doc_url || service.documentation_url;
  const docUrl = typeof rawDocUrl === 'string' && /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(rawDocUrl) ? rawDocUrl : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/90 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-blue-400/80 transition-all duration-200 group h-full">
      {/* Top Section: Header & Identificadores */}
      <div>
        <div className="flex items-start gap-3.5 mb-3.5">
          {/* Contenedor del Icono con fallback seguro */}
          <div className="w-12 h-12 shrink-0 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center p-2.5 overflow-hidden group-hover:scale-105 group-hover:bg-blue-50/50 transition-all">
            <img
              src={service.icon?.url}
              alt={service.name}
              width="48"
              height="48"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain select-none"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.parentElement) {
                  e.currentTarget.parentElement.innerText = 'AWS';
                  e.currentTarget.parentElement.className =
                    'w-12 h-12 shrink-0 bg-blue-50 text-blue-600 font-bold text-xs rounded-xl flex items-center justify-center border border-blue-100';
                }
              }}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1.5 mb-1">
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-wider truncate max-w-[140px]">
                {service.category?.name}
              </span>

              {isDeprecated ? (
                <span className="text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-1.5 py-0.2 rounded uppercase">
                  Sunset
                </span>
              ) : (
                <span className="text-[10px] font-medium text-gray-400 capitalize">
                  {service.details?.scope}
                </span>
              )}
            </div>

            <h3 className="text-gray-900 font-bold text-base leading-snug line-clamp-1 group-hover:text-blue-600 transition-colors" title={service.name}>
              {service.name}
            </h3>
          </div>
        </div>

        {/* Badges Principales: Precios, Capa Gratuita y Certificaciones */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getFreeTierBadgeClass(freeTierCategory)}`}>
            {freeTierCategory}
          </span>

          {visibleCerts.map((cert) => (
            <span
              key={cert}
              className="text-[10px] font-semibold text-emerald-800 bg-emerald-50/80 border border-emerald-200/60 px-1.5 py-0.5 rounded-md"
            >
              {cert}
            </span>
          ))}

          {remainingCertsCount > 0 && (
            <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-md" title={`${certifications.join(', ')}`}>
              +{remainingCertsCount}
            </span>
          )}
        </div>

        {/* Descripción concisa (Escaneo rápido en 2 líneas) */}
        <p className="text-gray-600 text-xs line-clamp-2 mb-3.5 leading-relaxed min-h-[34px]">
          {service.details?.description || "Sin descripción disponible."}
        </p>

        {/* Casos de uso destacados (Píldoras clave, máx 2) */}
        {service.details?.use_cases?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {service.details.use_cases.slice(0, 2).map((useCase, idx) => (
              <span
                key={idx}
                className="text-[10px] text-gray-600 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-md truncate max-w-[210px]"
                title={useCase}
              >
                • {useCase}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Section: Footer con Acciones Claras */}
      <div className="flex items-center justify-between pt-3.5 border-t border-gray-100 mt-3">
        <div className="flex items-center gap-2">
          {docUrl && (
            <a
              href={docUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 hover:border-blue-200 text-xs font-medium transition-colors cursor-pointer"
              title="Abrir documentación oficial de AWS"
            >
              <span>Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Call To Action explícito para abrir la ficha completa */}
        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-blue-600 group-hover:text-blue-700 transition-colors">
          <span>Ver ficha</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </div>
  );
}