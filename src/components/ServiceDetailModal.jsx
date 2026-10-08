import React, { useEffect, useRef } from "react";
import { X, ExternalLink, ShieldCheck, Download } from "lucide-react";
import { formatCertification } from "../utils/serviceFilters";

export default function ServiceDetailModal({ service, onClose }) {
  const modalRef = useRef(null);

  // Cerrar al pulsar Escape y prevenir scroll de fondo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  if (!service) return null;

  const isHttps = (url) => typeof url === "string" && /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(url);
  const docUrl = service.details?.documentation_url || service.details?.aws_doc_url || service.documentation_url;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={isHttps(service.icon?.url) ? service.icon.url : "#"}
              alt={service.name}
              className="w-14 h-14 object-contain bg-gray-50 p-1.5 rounded-xl border border-gray-100"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {service.category?.name}
                </span>
                {service.metadata?.status && service.metadata.status !== "active" && (
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      service.metadata.status === "deprecated"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {service.metadata.status === "deprecated" ? "Sunset / Deprecado" : "Legacy / Retirado"}
                  </span>
                )}
              </div>
              <h3 id="modal-title" className="text-lg font-bold text-gray-900 mt-1">
                {service.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-sm text-gray-600">
          <div>
            <h4 className="font-semibold text-gray-900 mb-1.5">Descripción General</h4>
            <p className="leading-relaxed">{service.details?.description}</p>
          </div>

          {/* Pricing & Free Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gray-50 border border-gray-100 p-3.5 rounded-xl">
              <span className="text-xs text-gray-400 block font-medium">Capa Gratuita</span>
              <div className="flex items-center gap-1.5 mt-1 font-semibold text-gray-800">
                <ShieldCheck
                  className={`w-4 h-4 ${
                    service.details?.pricing?.free_tier_type !== "No Free Tier" ? "text-green-500" : "text-gray-400"
                  }`}
                />
                <span>{service.details?.pricing?.free_tier_type || "No especificado"}</span>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-100 p-3.5 rounded-xl">
              <span className="text-xs text-gray-400 block font-medium">Modelo de Precios</span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block truncate" title={service.details?.pricing?.model}>
                {service.details?.pricing?.model || "Bajo demanda"}
              </span>
            </div>
          </div>

          {service.details?.pricing?.limits_summary && (
            <div className="bg-blue-50/70 border border-blue-100 p-3.5 rounded-xl">
              <span className="text-xs text-blue-700 block font-semibold">Límites y Condiciones Gratuitas</span>
              <p className="text-sm text-gray-700 mt-1 leading-relaxed">{service.details.pricing.limits_summary}</p>
            </div>
          )}

          {/* Use cases */}
          {service.details?.use_cases?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2.5">Casos de Uso Principales</h4>
              <ul className="space-y-2">
                {service.details.use_cases.map((useCase, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="flex items-center justify-center bg-blue-50 text-blue-600 text-xs font-bold w-5 h-5 rounded-full shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-gray-700 leading-normal">{useCase}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Modo Arquitecto (Sinergias) */}
          {service.learning?.architectural_synergies?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2.5">Modo Arquitecto (Sinergias de Solución)</h4>
              <ul className="space-y-2">
                {service.learning.architectural_synergies.map((synergy) => (
                  <li key={synergy.service_slug} className="bg-amber-50/80 border border-amber-200/60 rounded-xl p-3">
                    <span className="text-xs font-bold text-amber-800 uppercase tracking-wide">
                      {synergy.service_slug}
                    </span>
                    <p className="text-gray-700 mt-1 text-xs leading-normal">{synergy.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Certificaciones y Tips de Examen */}
          {service.learning?.certifications?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2.5">Certificaciones y Tips de Examen</h4>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {service.learning.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="bg-emerald-50 border border-emerald-200/70 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-lg"
                  >
                    {formatCertification(cert)}
                  </span>
                ))}
              </div>
              {service.learning?.exam_tips?.length > 0 && (
                <ul className="space-y-2">
                  {service.learning.exam_tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span className="text-gray-700 leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Tags */}
          {service.metadata?.tags?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Etiquetas del Catálogo</h4>
              <div className="flex flex-wrap gap-1.5">
                {service.metadata.tags.map((tag) => (
                  <span key={tag} className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-lg">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer con validación estricta de URLs externas */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
          {isHttps(docUrl) && (
            <a
              href={docUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-semibold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Documentación Oficial</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {isHttps(service.icon?.url) && (
            <a
              href={service.icon.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1A56DB] hover:bg-[#1A4BBD] text-white text-xs font-semibold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Icono</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
