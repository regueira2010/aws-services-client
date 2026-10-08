import React from "react";
import { ExternalLink, Shield, BookOpen, Layers, Scale, Heart, GitBranch } from "lucide-react";

export default function Footer({ totalServices = 280, version = "1.0.0", onOpenLegalModal }) {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16 text-xs text-gray-500">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Columna 1: Info del Proyecto */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="bg-[#232F3E] text-[#FF9900] p-1.5 rounded-lg border border-gray-700">
                <Layers className="w-4 h-4" />
              </div>
              <span className="font-bold text-gray-900 text-sm">
                AWS Cloud Community Catalog
              </span>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                Educativo (No oficial)
              </span>
            </div>
            <p className="text-gray-600 leading-relaxed max-w-md">
              Herramienta comunitaria de referencia abierta para estudiantes, desarrolladores y arquitectos.
              Incluye fichas técnicas, límites de capa gratuita y tips de examen para los {totalServices} servicios de AWS.
            </p>
            <div className="flex items-center gap-3 text-[11px] text-gray-400">
              <span>Versión catálogo: <span className="font-mono text-gray-600 font-semibold">v{version}</span></span>
              <span>•</span>
              <button
                type="button"
                onClick={onOpenLegalModal}
                className="text-blue-600 hover:text-blue-800 font-medium underline cursor-pointer"
              >
                Aviso Legal &amp; Marcas
              </button>
            </div>
          </div>

          {/* Columna 2: Recursos Oficiales de AWS */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Fuentes Oficiales AWS</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://docs.aws.amazon.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>AWS Documentation</span>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws.amazon.com/free/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>AWS Free Tier Oficial</span>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws.amazon.com/certification/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>Certificaciones Oficiales</span>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://calculator.aws/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>AWS Pricing Calculator</span>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              </li>
            </ul>
          </div>

          {/* Columna 3: Proyecto & Comunidad */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Open Source &amp; Legal</h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenLegalModal}
                  className="hover:text-blue-600 transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <Scale className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Aviso Legal &amp; Descargo</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLegalModal}
                  className="hover:text-blue-600 transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Licencia MIT (Comunitaria)</span>
                </button>
              </li>
              <li>
                <a
                  href="https://github.com/regueira2010/aws-services-client"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1.5"
                >
                  <GitBranch className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                  <span>Repositorio en GitHub</span>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws-services-api.onrender.com/swagger-ui/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Swagger UI de la API</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Sección de Atribución Obligatoria de Marca y Descargo Legal */}
        <div className="pt-6 border-t border-gray-100 space-y-2 text-[11px] text-gray-500">
          <p className="leading-relaxed">
            <strong>Descargo de Responsabilidad:</strong> Este sitio web es un proyecto educativo de código abierto independiente.
            <strong> NO</strong> está afiliado, patrocinado, respaldado ni asociado con Amazon Web Services, Inc. ni Amazon.com, Inc.
            Los precios, características y ofertas de capa gratuita cambian periódicamente; la única fuente oficial de verdad contractual es la documentación de AWS.
          </p>
          <p className="text-gray-400 leading-relaxed">
            <strong>Atribución de Marcas:</strong> Amazon Web Services, el logotipo de AWS y todas las marcas comerciales, nombres de servicio o logotipos relacionados son marcas registradas de Amazon.com, Inc. o sus filiales en EE.UU. y otros países. Su uso en este sitio es puramente descriptivo, educativo y no comercial bajo uso legítimo (fair use).
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-gray-400">
            <p>© {new Date().getFullYear()} AWS Cloud Community Catalog. Distribuido bajo Licencia MIT.</p>
            <p>Construido por y para la comunidad cloud.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
