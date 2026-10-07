import React, { useState } from 'react';
import { Download, Copy, Check } from 'lucide-react';
import { formatCertification, getFreeTierCategory } from '../utils/serviceFilters';

function getFreeTierBadgeClass(category) {
  if (category === 'Gratis de por vida') return 'text-emerald-700 bg-emerald-50 border-emerald-100';
  if (category === 'Gratis con límite mensual permanente') return 'text-blue-700 bg-blue-50 border-blue-100';
  if (category === 'Gratis con límite mensual por 12 meses') return 'text-amber-700 bg-amber-50 border-amber-100';
  return 'text-slate-600 bg-slate-100 border-slate-200';
}

export default function ServiceCard({ service }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(service.icon.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownload = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-5 flex flex-col justify-between shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md hover:border-blue-300/80 transition-all duration-200 cursor-pointer group h-full">
      {/* Header */}
      <div className="flex items-start gap-4 mb-3">
        <div className="w-12 h-12 shrink-0 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center p-2.5 overflow-hidden">
          <img
            src={service.icon.url}
            alt={service.name}
            className="w-full h-full object-contain select-none group-hover:scale-105 transition-transform"
            loading="lazy"
            onError={(e) => {
              // Fallback sutil si el icono falla
              e.currentTarget.style.display = 'none';
              if (e.currentTarget.parentElement) {
                e.currentTarget.parentElement.innerText = 'AWS';
                e.currentTarget.parentElement.className = 'w-12 h-12 shrink-0 bg-blue-50 text-blue-600 font-bold text-xs rounded-xl flex items-center justify-center border border-blue-100';
              }
            }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-wider truncate max-w-[120px]">
              {service.category?.name}
            </span>
            <span className="text-[10px] font-medium text-gray-500 bg-gray-50 px-2 py-0.5 rounded-md truncate max-w-[110px]">
              {service.details?.scope}
            </span>
          </div>
          <h3 className="text-gray-900 font-bold text-base leading-snug line-clamp-1" title={service.name}>
            {service.name}
          </h3>
        </div>
      </div>

      {/* Pricing */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className="text-[10px] font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
          {service.details?.pricing?.model}
        </span>
        <span className={`text-[10px] font-semibold px-2 py-1 rounded-md border ${getFreeTierBadgeClass(getFreeTierCategory(service))}`}>
          {getFreeTierCategory(service)}
        </span>
      </div>
      <p className="text-xs text-slate-600 line-clamp-2 mb-2 leading-relaxed font-medium">
        {service.details?.pricing?.limits_summary}
      </p>
      {service.details?.pricing?.exceptions_and_details && (
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed italic">
          {service.details.pricing.exceptions_and_details}
        </p>
      )}

      {/* Description */}
      <p className="text-gray-600 text-xs line-clamp-2 mb-5 leading-relaxed min-h-[32px]">
        {service.details?.description}
      </p>

      {/* Learning Sections */}
      <div className="space-y-4 mb-5">
        <section>
          <h4 className="text-xs font-bold text-gray-800 mb-2">Casos de uso</h4>
          <ul className="space-y-1.5">
            {service.details?.use_cases?.map((useCase) => (
              <li key={useCase} className="text-[11px] text-gray-600 flex gap-2 leading-relaxed">
                <span className="text-blue-500 font-bold">•</span>
                <span>{useCase}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h4 className="text-xs font-bold text-gray-800 mb-2">Modo Arquitecto</h4>
          <ul className="space-y-1.5">
            {service.learning?.architectural_synergies?.map((synergy) => (
              <li key={synergy.service_slug} className="text-[11px] text-gray-600 leading-relaxed">
                <span className="font-semibold text-amber-700">{synergy.service_slug}:</span>{" "}
                {synergy.reason}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h4 className="text-xs font-bold text-gray-800 mb-2">Certificaciones y Tips</h4>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {service.learning?.certifications?.map((certification) => (
              <span key={certification} className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                {formatCertification(certification)}
              </span>
            ))}
          </div>
          <ul className="space-y-1.5">
            {service.learning?.exam_tips?.map((tip) => (
              <li key={tip} className="text-[11px] text-gray-600 flex gap-2 leading-relaxed">
                <span className="text-emerald-600 font-bold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Footer / Actions */}
      <div className="flex items-center justify-between pt-3.5 border-t border-gray-100 mt-auto">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono font-medium">
          <span className="uppercase">{service.icon.format}</span>
          <span className="text-[10px] text-gray-300">•</span>
          <span className="text-[10px] text-gray-400">v{awsDataVersionOrFormat(service)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              copied
                ? 'border-green-500 bg-green-50 text-green-600'
                : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-700'
            }`}
            title="Copiar URL del icono"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
          {service.details?.aws_doc_url?.startsWith('https://') && (
            <a
              href={service.details.aws_doc_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDownload}
              className="bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-600 border border-gray-200 hover:border-blue-200 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
              title="Documentación de AWS"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Docs AWS</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper seguro por si el formato o versión varía
function awsDataVersionOrFormat(service) {
  return service.icon.dimensions ? service.icon.dimensions.split('x')[0] : '2.4';
}