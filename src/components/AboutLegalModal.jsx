import React, { useEffect, useRef } from "react";
import { X, ShieldAlert, Scale, GraduationCap, GitPullRequest, ExternalLink, Heart } from "lucide-react";

export default function AboutLegalModal({ isOpen, onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-200 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4 bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 id="legal-modal-title" className="text-base font-bold text-gray-900">
                Acerca del Proyecto y Aviso Legal
              </h2>
              <p className="text-xs text-gray-500">
                Transparencia, atribución de marcas y términos de uso comunitario (v1.0)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido / Términos */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-gray-600 leading-relaxed">
          {/* Misión Educativa */}
          <section className="space-y-2">
            <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              <h3>1. Misión Educativa y Sin Fines de Lucro</h3>
            </div>
            <p>
              Este proyecto es una iniciativa de código abierto creada exclusivamente con propósitos educativos,
              de divulgación tecnológica y ayuda para estudiantes o profesionales preparando certificaciones
              en la nube de Amazon Web Services.
            </p>
            <p>
              El sitio web es de acceso libre y gratuito, no recopila datos personales, no monetiza ni realiza
              actividad comercial alguna.
            </p>
          </section>

          {/* Descargo de Responsabilidad */}
          <section className="space-y-2 bg-amber-50/70 border border-amber-200/60 rounded-xl p-4 text-amber-950">
            <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <h3>2. Descargo de Responsabilidad (Disclaimer)</h3>
            </div>
            <p>
              <strong>Independencia:</strong> Este proyecto <strong>NO</strong> está afiliado, respaldado,
              patrocinado ni vinculado oficialmente con <em>Amazon.com, Inc.</em>, <em>Amazon Web Services, Inc.</em> ni
              ninguna de sus empresas filiales.
            </p>
            <p>
              <strong>Fuente de Verdad:</strong> Las características técnicas, niveles de capa gratuita,
              límites y esquemas de precios de la nube evolucionan de forma constante. La información reflejada en este
              catálogo proviene de análisis educativos y volcados de APIs abiertas comunitarias. La única fuente
              definitiva y contractual de información es la documentación oficial publicada en{" "}
              <a
                href="https://aws.amazon.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 underline hover:text-blue-900 inline-flex items-center gap-0.5"
              >
                aws.amazon.com <ExternalLink className="w-3 h-3 inline" />
              </a>.
            </p>
            <p>
              Los mantenedores del proyecto no asumen responsabilidad alguna por costos inesperados, decisiones de
              arquitectura o implementaciones en entornos productivos derivadas de los datos aquí mostrados.
            </p>
          </section>

          {/* Atribución de Marcas */}
          <section className="space-y-2">
            <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
              <Scale className="w-4 h-4 text-gray-700" />
              <h3>3. Atribución de Marcas Comerciales</h3>
            </div>
            <p className="border-l-2 border-gray-300 pl-3 italic text-gray-500">
              "Amazon Web Services, AWS, el logotipo de AWS y las marcas o nombres de servicios de AWS
              utilizados en este catálogo son marcas comerciales registradas de Amazon.com, Inc. o sus filiales en los
              Estados Unidos y/o en otros países."
            </p>
            <p>
              Todos los nombres de productos, logotipos e iconos se utilizan en este catálogo únicamente con fines
              identificativos y de referencia educacional bajo la doctrina de <em>nominative fair use</em> (uso legítimo nominativo).
            </p>
          </section>

          {/* Licencia MIT */}
          <section className="space-y-2">
            <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
              <Heart className="w-4 h-4 text-rose-500" />
              <h3>4. Licenciamiento de Código Abierto (MIT)</h3>
            </div>
            <p>
              El código fuente de este cliente frontend está publicado bajo los términos de la <strong>Licencia MIT</strong>:
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-[11px] text-gray-600">
              El software se proporciona "tal cual", sin garantía de ningún tipo, expresa o implícita, incluyendo pero no
              limitándose a las garantías de comerciabilidad o idoneidad para un propósito particular. En ningún caso los
              autores serán responsables de reclamaciones o daños derivados de su uso.
            </div>
          </section>

          {/* Comunidad y Contribución */}
          <section className="space-y-2 bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-blue-950">
            <div className="flex items-center gap-2 font-bold text-blue-900 text-sm">
              <GitPullRequest className="w-4 h-4 text-blue-600" />
              <h3>5. Comunidad y Correcciones</h3>
            </div>
            <p>
              ¿Detectaste algún dato técnico desactualizado o un cambio en la capa gratuita de AWS? Puedes abrir un
              Issue o proponer un Pull Request para mejorar el catálogo de todos los estudiantes:
            </p>
            <div className="pt-1">
              <a
                href="https://github.com/regueira2010/aws-services-client"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors shadow-2xs"
              >
                <span>Contribuir en GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </section>
        </div>

        {/* Footer del Modal */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Entendido y Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
