import React, { useState, useEffect } from "react";
import { Info, X, ShieldAlert, ArrowRight } from "lucide-react";

const STORAGE_DISCLAIMER_KEY = "aws_catalog_disclaimer_dismissed_v1";

export default function LegalNoticeBanner({ onOpenLegalModal }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(STORAGE_DISCLAIMER_KEY);
    if (!dismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(STORAGE_DISCLAIMER_KEY, "true");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Aviso Legal y Descargo de Responsabilidad"
      className="bg-amber-500/10 border-b border-amber-500/20 text-amber-950 backdrop-blur-xs relative z-30"
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
          <p className="leading-tight truncate sm:whitespace-normal">
            <span className="font-bold text-amber-900">Proyecto Educativo Comunitario:</span>{" "}
            Herramienta de referencia no oficial. No afiliada ni respaldada por Amazon Web Services.
            Los precios y características cambian; consulta siempre la documentación oficial.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenLegalModal}
            className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-950 underline decoration-amber-400 hover:decoration-amber-800 cursor-pointer transition-colors"
          >
            <span>Aviso Legal</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Cerrar aviso legal temporalmente"
            className="p-1 rounded-md text-amber-700 hover:text-amber-900 hover:bg-amber-200/50 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
