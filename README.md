# AWS Cloud Community Catalog & Reference

Catálogo abierto y educativo para explorar fichas técnicas, niveles de capa gratuita, tips de certificación y recursos de los 280 servicios de AWS.

## Stack

- React 19
- Vite 8
- Tailwind CSS v4
- Lucide React
- Oxlint

## Variables de entorno

Crear `.env` en la raíz tomando como base `.env.example`:

```bash
cp .env.example .env
```

```ini
VITE_API_BASE_URL=https://aws-services-api.onrender.com
```

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Modo desarrollo (http://localhost:5173)
npm run dev

# Compilar para producción (dist/)
npm run build

# Previsualizar build
npm run preview
```

## API Backend

Base URL: `https://aws-services-api.onrender.com`

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/services` | Lista paginada del catálogo (soporta `page`, `limit`, ETag / 304). |
| `GET` | `/api/v1/services/{slug}` | Ficha detallada, casos de uso, sinergias y tips de examen. |
| `GET` | `/actuator/health` | Estado del backend y chequeo de salud. |

OpenAPI Spec: `https://aws-services-api.onrender.com/v3/api-docs`  
Swagger UI: `https://aws-services-api.onrender.com/swagger-ui/index.html`

## Arquitectura del Cliente

```
src/
├── services/
│   └── awsApi.js              # Cliente HTTP con toggle dual (Prod/Local), ETag/304 y reintentos
├── hooks/
│   └── useDebounce.js         # Debounce para búsqueda en tiempo real
├── components/
│   ├── Header.jsx             # Switch de backend (Prod/Local), badges y Swagger UI
│   ├── CatalogFilters.jsx     # Filtros rápidos, selectores con conteos y filtros avanzados
│   ├── CatalogSkeleton.jsx    # Grilla esquelética con pulso
│   ├── Pagination.jsx         # Paginación (10, 20, 50 por página con elipsis)
│   ├── ServiceCard.jsx        # Tarjeta concisa con 2 líneas de texto y enlace a docs
│   ├── ServiceDetailModal.jsx # Ficha modal cargada bajo demanda (React.lazy)
│   ├── LegalNoticeBanner.jsx  # Banner de aviso legal educativo descartable
│   ├── AboutLegalModal.jsx    # Modal de transparencia, licencia MIT y atribución de marcas
│   └── Footer.jsx             # Pie de página con recursos oficiales y notas legales
└── utils/
    └── serviceFilters.js      # Diccionario dinámico de certificaciones y capa gratuita
```

- **Rendimiento:** Carga inicial dividida en chunks (`vendor`, `icons`, `ServiceDetailModal` vía `React.lazy`). Petición única de los 280 servicios persistida en `localStorage` con validación condicional `If-None-Match`.
- **Despliegue:** Configurado con `base: './'` y workflow de GitHub Actions (`.github/workflows/deploy.yml`) con fallback `public/404.html`.

## Licencia y Aviso Legal

- **Licencia:** Distribuido bajo [Licencia MIT](LICENSE) con fines puramente educativos y sin fines de lucro.
- **Aviso:** Proyecto no oficial e independiente. No está afiliado, respaldado ni patrocinado por Amazon Web Services, Inc.
- **Marcas:** Amazon Web Services y el logotipo de AWS son marcas comerciales registradas de Amazon.com, Inc. o sus filiales.
