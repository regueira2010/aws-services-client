# Data Schema Contract

## 1. Propósito

Este documento define el contrato canónico de datos para el catálogo de servicios de AWS consumido por `aws-dashboard`.

El contrato establece:

- La estructura de la respuesta.
- Los campos obligatorios y opcionales.
- Los tipos de datos y valores permitidos.
- Las reglas de identidad, unicidad y normalización.
- Las reglas de paginación, versionado y trazabilidad.
- Los criterios mínimos de validación antes de publicar un catálogo.

La fuente de datos actual es un JSON estático. El mismo contrato puede utilizarse posteriormente como respuesta de una API REST versionada.

## 2. Estado y versionado

| Propiedad | Valor actual |
| --- | --- |
| API version | `v1` reservada para la futura API REST |
| Contract version | `1.1.0` |
| Catalog version | `2026.09` |
| Provider | `Amazon Web Services` |
| Resource type | `service` |
| Total de categorías | `23` |
| Total de servicios | `292` |
| Última generación | ISO 8601 UTC |

### Compatibilidad

- Los campos existentes no se eliminan dentro de la misma versión mayor.
- Los campos nuevos deben ser opcionales para clientes existentes.
- Los cambios incompatibles requieren una nueva versión mayor del contrato.
- Los enums deben ampliarse de forma compatible; los consumidores deben tolerar valores desconocidos.
- Los identificadores y slugs publicados son estables y no se reutilizan.

## 3. Envelope de respuesta

La respuesta canónica mantiene el envelope existente:

```json
{
  "info": {},
  "pagination": {},
  "results": []
}
```

### 3.1 `info`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | ---: | --- |
| `name` | string | sí | Nombre lógico del catálogo. |
| `version` | string | sí | Versión de compatibilidad del catálogo. Se mantiene por compatibilidad histórica. |
| `contract_version` | semver string | sí | Versión normativa del contrato. |
| `catalog_version` | string | sí | Versión o periodo de los datos publicados. Formato recomendado `YYYY.MM`. |
| `provider` | string | sí | Proveedor catalogado. Actualmente `Amazon Web Services`. |
| `total_categories` | integer | sí | Número de categorías únicas en `results`. |
| `total_services` | integer | sí | Número de servicios publicados en `results`. |
| `updated_at` | date-time UTC | sí | Momento de generación o publicación del catálogo. |
| `enrichment_provider` | string | no | Sistema que enriqueció los datos. |

Regla: `total_categories` y `total_services` deben calcularse a partir de la respuesta, nunca mantenerse como valores manuales.

### 3.2 `pagination`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | ---: | --- |
| `total` | integer | sí | Número total de resultados de la respuesta o colección. |
| `page` | integer | sí en modo offset | Página actual, empezando en `1`. |
| `limit` | integer | sí | Máximo de elementos solicitados. |
| `pages` | integer | sí en modo offset | Número total de páginas. |
| `has_more` | boolean | sí | Indica si existen más resultados. |
| `next_cursor` | string o null | sí | Cursor opaco para la siguiente página. Actualmente `null`. |
| `next` | URI o null | no | Enlace de la siguiente página. |
| `prev` | URI o null | no | Enlace de la página anterior. |

La implementación estática actual publica todos los servicios en una página. Una API de gran volumen debe utilizar cursor-based pagination:

```json
{
  "pagination": {
    "limit": 50,
    "has_more": true,
    "next_cursor": "opaque-cursor-value"
  }
}
```

Los cursores son opacos, no deben ser interpretados por los clientes y pueden expirar.

## 4. Recurso `Service`

Cada elemento de `results` representa un servicio de AWS.

### 4.1 Identidad

| Campo | Tipo | Obligatorio | Restricciones |
| --- | --- | ---: | --- |
| `id` | string | sí | Único globalmente, inmutable y no reutilizable. |
| `slug` | string | sí | Único dentro del proveedor y tipo de recurso. |
| `name` | string | sí | Nombre comercial o público del servicio. |
| `type` | enum | sí | Actualmente `service`. |

Formato recomendado para nuevas identidades:

```text
id: aws:service:amazon-efs
slug: amazon-efs
```

Los slugs deben estar en minúsculas y contener únicamente letras ASCII, números y guiones. No deben incluir espacios, acentos ni información de categoría.

### 4.2 `category`

```json
{
  "id": "cat-almacenamiento",
  "slug": "almacenamiento",
  "name": "Almacenamiento"
}
```

Los tres campos son obligatorios. `category.id` y `category.slug` deben ser estables. El nombre puede cambiar por traducción o revisión editorial sin cambiar el identificador.

### 4.3 `icon`

```json
{
  "url": "https://cdn.example.com/icons/amazon-efs.svg",
  "format": "svg",
  "dimensions": "32x32"
}
```

| Campo | Tipo | Obligatorio | Restricciones |
| --- | --- | ---: | --- |
| `url` | URI HTTPS | sí | Debe usar HTTPS y un dominio permitido. |
| `format` | enum string | sí | Actualmente `svg`. |
| `dimensions` | string | no | Formato `WIDTHxHEIGHT`; se recomienda migrar a objeto numérico. |

Evolución recomendada:

```json
"dimensions": {
  "width": 32,
  "height": 32
}
```

### 4.4 `details`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | ---: | --- |
| `description` | string | sí | Descripción funcional del servicio. |
| `aws_doc_url` | URI HTTPS | sí | Enlace a documentación, pricing o página oficial de AWS. |
| `use_cases` | array de strings | sí | Casos de uso principales. Puede ser vacío. |
| `free_tier` | boolean | legado | Campo histórico. No debe utilizarse como fuente única de pricing. |
| `scope` | enum | sí | Alcance predominante del servicio o recurso. |
| `pricing` | object | sí | Información resumida y no contractual de precios. |

`pricing_model` dentro de `details` está deprecado y no debe volver a generarse. La fuente canónica es `details.pricing.model`.

### 4.5 `details.scope`

Valores canónicos:

```text
regional
 global
zonal
multi_scope
unknown
```

El valor describe el alcance predominante, no garantiza que todos los planos del servicio tengan el mismo alcance. Un servicio AWS puede tener control plane global y data plane regional.

Para una futura versión puede ampliarse a:

```json
{
  "classification": "regional",
  "control_plane": "global",
  "data_plane": "regional",
  "supported_regions": ["us-east-1", "eu-west-1"],
  "partitions": ["aws"]
}
```

### 4.6 `details.pricing`

```json
{
  "model": "pay_as_you_go",
  "free_tier_type": "credits",
  "limits_summary": "Descripción editorial del límite publicado."
}
```

Valores canónicos de `model`:

```text
pay_as_you_go
free
provisioned
byol
subscription
per_request
per_unit
tiered
reserved
mixed
unknown
```

El modelo es una clasificación editorial. No sustituye una cotización ni pretende representar todas las dimensiones de facturación de AWS.

Valores canónicos de `free_tier_type`:

```text
none
always_free
free_trial
credits
service_free_tier
twelve_months_free
unknown
```

La capa gratuita debe interpretarse junto con `limits_summary`, la URL de fuente y la fecha de verificación. `credits` representa créditos o promociones de cuenta y no necesariamente una cuota gratuita permanente del servicio.

Evolución recomendada para una descripción precisa:

```json
{
  "type": "credits",
  "eligibility": "new_accounts",
  "duration": {
    "value": 6,
    "unit": "months"
  },
  "limit": {
    "value": 200,
    "currency": "USD"
  },
  "scope": "account",
  "last_verified_at": "2026-09-22T18:43:56Z"
}
```

### 4.7 `metadata`

```json
{
  "is_active": true,
  "status": "active",
  "tags": ["storage", "nfs"],
  "updated_at": "2026-09-22T18:43:56Z"
}
```

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | ---: | --- |
| `is_active` | boolean | sí | Compatibilidad histórica y filtro operativo. |
| `status` | enum | sí | Estado del ciclo de vida. |
| `tags` | array de strings | sí | Etiquetas de búsqueda y clasificación. |
| `updated_at` | date-time UTC | sí | Última actualización del registro en este catálogo. |

Valores de `status`:

```text
active
preview
deprecated
retired
unknown
```

Cuando `status` sea `deprecated` o `retired`, se recomienda añadir:

```json
"deprecation": {
  "announced_at": "2026-01-10T00:00:00Z",
  "effective_at": "2026-06-01T00:00:00Z",
  "retirement_at": "2027-01-01T00:00:00Z",
  "replacement_service_id": "aws:service:replacement",
  "migration_url": "https://..."
}
```

### 4.8 `learning`

`learning` es un bloque editorial opcional. No forma parte de la identidad técnica de AWS.

```json
{
  "architectural_synergies": [
    {
      "service_slug": "amazon-ec2",
      "reason": "Almacenamiento compartido para instancias."
    }
  ],
  "certifications": ["CLF-C02", "SAA-C03"],
  "certification_details": [
    {
      "code": "CLF-C02",
      "name": "AWS Certified Cloud Practitioner"
    },
    {
      "code": "SAA-C03",
      "name": "AWS Certified Solutions Architect - Associate"
    }
  ],
  "exam_tips": ["Consejo editorial para preparación del examen."]
}
```

Reglas:

- `architectural_synergies` debe ser un array.
- `service_slug` debe referenciar un slug existente o marcarse como externo/no resuelto.
- `certifications` debe contener códigos de certificación, no nombres traducidos.
- `certification_details` es un campo opcional y derivado; contiene el código estable y el nombre legible.
- Cada elemento de `certification_details.code` debe existir en `certifications`.
- `certification_details.name` puede localizarse en el futuro, pero el código no se traduce.
- `exam_tips` es contenido editorial y puede cambiar sin alterar la identidad del servicio.

## 5. Fechas y zonas horarias

Todas las fechas deben usar ISO 8601 en UTC:

```text
2026-09-22T18:43:56Z
```

No se deben publicar fechas locales, timestamps sin zona horaria ni formatos ambiguos como `22/09/2026`.

Semántica recomendada:

- `info.updated_at`: generación o publicación del catálogo.
- `metadata.updated_at`: actualización del registro dentro del catálogo.
- `last_verified_at`: última verificación contra una fuente externa.
- `effective_from`: inicio de vigencia de un dato.
- `effective_until`: final de vigencia de un dato.

La fecha de ejecución del migrador no debe presentarse como si fuera la fecha de modificación de AWS.

## 6. Provenance y trazabilidad

Para una API empresarial se recomienda añadir un bloque opcional:

```json
"provenance": {
  "source": "aws",
  "source_url": "https://aws.amazon.com/efs/",
  "source_version": "2026.09",
  "last_verified_at": "2026-09-22T18:43:56Z",
  "ingested_at": "2026-09-22T18:43:56Z"
}
```

Las respuestas HTTP de la futura API deben soportar:

```http
X-Request-Id: req_...
X-Correlation-Id: corr_...
ETag: "catalog-hash"
Last-Modified: Mon, 22 Sep 2026 18:43:56 GMT
```

Para operaciones `GET`, la operación debe ser segura e idempotente. Las operaciones de escritura futuras deben aceptar `Idempotency-Key`.

## 7. Enlaces y HATEOAS

El contrato actual contiene URLs dentro de `icon` y `details`. La futura API debe ofrecer enlaces explícitos:

```json
"links": {
  "self": "/v1/services/amazon-efs",
  "documentation": "https://aws.amazon.com/efs/",
  "pricing": "https://aws.amazon.com/efs/pricing/",
  "icon": "https://cdn.example.com/icons/amazon-efs.svg"
}
```

Los enlaces deben usar HTTPS y pasar una allowlist de dominios si el catálogo se expone públicamente.

## 8. Internacionalización

Los identificadores técnicos (`id`, `slug`, enums y códigos de certificación) no se traducen.

Para nombres y contenido editorial se recomienda elegir una política única:

1. `Accept-Language` en la API.
2. Campo `locale` en cada respuesta.
3. Objeto de traducciones por campo.

No se deben mezclar idiomas dentro del mismo documento sin declarar el locale.

## 9. Reglas de integridad

Antes de publicar un catálogo, deben cumplirse todas estas reglas:

- `results` es un array.
- Cada servicio tiene `id`, `slug`, `name`, `type`, `category`, `icon`, `details`, `metadata` y `learning`.
- Los `id` son únicos.
- Los `slug` son únicos.
- Las categorías tienen `id`, `slug` y `name`.
- `info.total_services === results.length`.
- `info.total_categories` coincide con el número de categorías únicas.
- `pagination.total === results.length` en el snapshot estático.
- `pagination.limit >= results.length` en el snapshot completo.
- Todos los timestamps son ISO 8601 UTC.
- Todos los valores enum pertenecen a la lista permitida o son `unknown`.
- Los enlaces obligatorios usan HTTPS.
- Las sinergias no contienen referencias imposibles sin marcar.
- No existen campos duplicados con semántica equivalente, especialmente `pricing_model` y `pricing.model`.

Los duplicados no deben resolverse silenciosamente. Deben registrarse, justificar la elección canónica y producir un reporte de migración.

## 10. Ejemplo de recurso válido

```json
{
  "id": "aws-srv-001",
  "slug": "amazon-efs",
  "name": "Amazon EFS",
  "type": "service",
  "category": {
    "id": "cat-almacenamiento",
    "slug": "almacenamiento",
    "name": "Almacenamiento"
  },
  "icon": {
    "url": "https://cdn.example.com/icons/amazon-efs.svg",
    "format": "svg",
    "dimensions": "32x32"
  },
  "details": {
    "description": "Sistema de archivos administrado y compartido.",
    "aws_doc_url": "https://aws.amazon.com/efs/",
    "use_cases": ["Almacenamiento compartido para instancias EC2"],
    "free_tier": true,
    "scope": "regional",
    "pricing": {
      "model": "pay_as_you_go",
      "free_tier_type": "credits",
      "limits_summary": "Consultar condiciones vigentes en AWS."
    }
  },
  "metadata": {
    "is_active": true,
    "status": "active",
    "tags": ["storage", "file-system"],
    "updated_at": "2026-09-22T18:43:56Z"
  },
  "learning": {
    "architectural_synergies": [],
    "certifications": ["CLF-C02", "SAA-C03"],
    "certification_details": [
      {
        "code": "CLF-C02",
        "name": "AWS Certified Cloud Practitioner"
      },
      {
        "code": "SAA-C03",
        "name": "AWS Certified Solutions Architect - Associate"
      }
    ],
    "exam_tips": []
  }
}
```

## 11. Errores HTTP para la futura API

La API debe devolver errores con una estructura estable:

```json
{
  "error": {
    "code": "invalid_parameter",
    "message": "El parámetro limit no es válido.",
    "request_id": "req_01...",
    "details": [
      {
        "field": "limit",
        "reason": "must_be_between_1_and_100"
      }
    ]
  }
}
```

Códigos mínimos recomendados:

```text
invalid_request
invalid_parameter
not_found
conflict
rate_limited
upstream_unavailable
internal_error
```

No se deben exponer stack traces, rutas internas, credenciales ni detalles de infraestructura.

## 12. Política de publicación

El pipeline de datos debe seguir este orden:

1. Leer la fuente original.
2. Validar JSON y estructura mínima.
3. Normalizar enums y fechas.
4. Resolver duplicados con reglas explícitas.
5. Validar unicidad y referencias.
6. Calcular totales.
7. Generar snapshot migrado.
8. Ejecutar validaciones automatizadas.
9. Crear backup del snapshot anterior.
10. Publicar únicamente si todas las validaciones pasan.

El archivo normalizado actual se genera mediante [fix_aws_data.js](../scripts/fix_aws_data.js). El dashboard consume [aws_api_final.json](../src/data/aws_api_final.json).

## 13. Evolución futura

La siguiente versión mayor del contrato debería considerar:

- Separar `meta`, `data` y `links` del envelope actual.
- Adoptar cursor-based pagination como estándar principal.
- Convertir `free_tier` en un objeto estructurado.
- Añadir `provenance` y `last_verified_at`.
- Añadir enlaces HATEOAS.
- Incorporar locale e i18n.
- Publicar OpenAPI y JSON Schema como artefactos normativos.
- Añadir ETag y caching HTTP.
- Separar catálogo técnico, pricing y contenido educativo en recursos versionables.

Hasta entonces, este documento define el contrato `1.1.0` compatible con el snapshot estático actual.
