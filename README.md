# AWS Cloud Catalog & Icons

Interfaz web para explorar, filtrar y consultar la ficha técnica y los iconos oficiales de los 280 servicios del catálogo de AWS.

## Stack

- React 19
- Vite 8
- Tailwind CSS v4
- Lucide React
- Oxlint

## Requisitos previos

- Node.js >= 20
- npm >= 10

## Variables de entorno

Crear un archivo `.env` en la raíz tomando como base `.env.example`:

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

# Compilar para producción
npm run build

# Previsualizar build local
npm run preview

# Ejecutar linter
npm run lint
```

## API Backend

Base URL: `https://aws-services-api.onrender.com`

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/services` | Lista paginada del catálogo (soporta `page`, `limit` y cabeceras ETag / HTTP 304). |
| `GET` | `/api/v1/services/{slug}` | Ficha técnica detallada, casos de uso, sinergias y tips de examen. |
| `GET` | `/actuator/health` | Estado del servicio y disponibilidad de endpoints. |

OpenAPI Spec: `https://aws-services-api.onrender.com/v3/api-docs`  
Swagger UI: `https://aws-services-api.onrender.com/swagger-ui/index.html`

## Arquitectura del Cliente

```
src/
├── services/
│   └── awsApi.js          # Cliente HTTP con soporte ETag/304, reintentos y errores RFC 7807
├── hooks/
│   └── useDebounce.js     # Control de retardo para el input de búsqueda
├── components/
│   ├── Header.jsx         # Metadatos del catálogo y sincronización manual
│   ├── CatalogFilters.jsx # Filtros por categoría, certificación, capa gratuita y estado
│   ├── CatalogSkeleton.jsx# Estado de carga esquelético
│   ├── ServiceCard.jsx    # Tarjeta de servicio con copia de icono y enlace oficial
│   └── ServiceDetailModal.jsx # Ficha técnica modal con navegación accesible
├── utils/
│   └── serviceFilters.js  # Normalización de texto y mapeo de certificaciones
├── App.jsx                # Estado global y orquestación
└── main.jsx               # Montaje React DOM
```

- **Caché y Red:** Los 280 servicios se descargan en una sola petición (`limit=300`, ~35 KB comprimidos) y se persisten en `localStorage`. Las peticiones subsiguientes envían la cabecera `If-None-Match: <etag>`; si no hay cambios, el backend responde `304 Not Modified` y se reutiliza la copia local.
- **Búsqueda en cliente:** Búsqueda en memoria sobre nombres, slugs, categorías, tags y casos de uso con debounce de 200 ms.
