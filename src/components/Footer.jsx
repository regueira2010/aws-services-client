import React from "react";
import { ExternalLink, Shield, BookOpen, Layers } from "lucide-react";

export default function Footer({ totalServices = 280, version = "1.0.0" }) {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16 text-xs text-gray-500">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Columna 1: Info del Proyecto */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="bg-[#1A56DB] text-white p-1.5 rounded-lg">
                <Layers className="w-4 h-4" />
              </div>
              <span className="font-bold text-gray-900 text-sm">AWS Cloud Catalog & Icons</span>
            </div>
            <p className="text-gray-600 leading-relaxed max-w-md">
              Catálogo de referencia rápida con fichas técnicas, límites de capa gratuita,
              tips de certificación e iconos oficiales de los {totalServices} servicios de Amazon Web Services.
            </p>
            <div className="text-[11px] text-gray-400">
              Versión del catálogo: <span className="font-mono text-gray-600">v{version}</span>
            </div>
          </div>

          {/* Columna 2: Recursos de AWS */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Recursos AWS</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://aws.amazon.com/architecture/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>Architecture Center</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws.amazon.com/free/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>Free Tier Official</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws.amazon.com/certification/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>Certificaciones AWS</span>
                  <ExternalLink className="w-3 h-3" />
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
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Columna 3: API & Especificaciones */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-xs uppercase tracking-wider">Backend API</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://aws-services-api.onrender.com/swagger-ui/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>Swagger UI Interactivo</span>
                </a>
              </li>
              <li>
                <a
                  href="https://aws-services-api.onrender.com/v3/api-docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <Shield className="w-3 h-3" />
                  <span>OpenAPI Spec (JSON)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://aws-services-api.onrender.com/actuator/health"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1"
                >
                  <span>Health Check Actuator</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra Inferior de Copyright */}
        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-gray-400">
          <p>© {new Date().getFullYear()} AWS Cloud Catalog. Datos obtenidos de la API Educativa.</p>
          <p>Amazon Web Services y el logotipo de AWS son marcas comerciales registradas de Amazon.com, Inc.</p>
        </div>
      </div>
    </footer>
  );
}
