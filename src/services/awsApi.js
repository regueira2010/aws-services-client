const DEFAULT_PROD_URL = "https://aws-services-api.onrender.com";
const DEFAULT_LOCAL_URL = "http://localhost:8080";

export const API_ENVIRONMENTS = {
  prod: {
    id: "prod",
    name: "Producción",
    badge: "Cloud (Render)",
    flag: "☁️",
    url: import.meta.env.VITE_API_BASE_URL || DEFAULT_PROD_URL,
  },
  local: {
    id: "local",
    name: "Local",
    badge: "Localhost :8080",
    flag: "💻",
    url: DEFAULT_LOCAL_URL,
  },
};

const STORAGE_ENV_KEY = "aws_catalog_api_env";

export function getActiveEnvironment() {
  const saved = localStorage.getItem(STORAGE_ENV_KEY);
  return saved && API_ENVIRONMENTS[saved] ? saved : "prod";
}

export function setActiveEnvironment(envKey) {
  if (API_ENVIRONMENTS[envKey]) {
    localStorage.setItem(STORAGE_ENV_KEY, envKey);
  }
}

export function getApiBaseUrl(envKey) {
  const current = API_ENVIRONMENTS[envKey] || API_ENVIRONMENTS.prod;
  return current.url;
}

/**
 * Representa un error estructurado según RFC 7807 (Problem Details) o HTTP estándar
 */
export class ApiError extends Error {
  constructor(status, problemDetail = {}) {
    super(problemDetail?.detail || problemDetail?.title || `Error HTTP ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.title = problemDetail?.title || "Error en la petición";
    this.detail = problemDetail?.detail || null;
    this.type = problemDetail?.type || null;
    this.instance = problemDetail?.instance || null;
    this.invalidParams = problemDetail?.invalid_params || null;
    this.isRateLimited = status === 429;
  }
}

const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504]);

/**
 * Función fetch resiliente con timeout, reintentos ante fallos de red y respuestas 502/503/504
 */
async function fetchWithRetry(url, options = {}) {
  const {
    retries = 4,
    delayMs = 2000,
    timeoutMs = 25000,
    onRetry,
    ...fetchOptions
  } = options;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Si Render aún está arrancando (502/503/504), reintentar antes de fallar
      if (TRANSIENT_HTTP_STATUSES.has(response.status) && attempt < retries) {
        onRetry?.({ attempt: attempt + 1, retries, status: response.status });
        await new Promise((res) => setTimeout(res, delayMs * (attempt + 1)));
        continue;
      }

      return response;
    } catch (err) {
      clearTimeout(timeoutId);
      const isLastAttempt = attempt === retries;
      if (isLastAttempt) {
        if (err.name === "AbortError") {
          throw new ApiError(504, {
            title: "Tiempo de espera agotado",
            detail: `El servidor tardó demasiado en responder en ${url}.`,
          });
        }
        throw err;
      }
      onRetry?.({ attempt: attempt + 1, retries, error: err });
      await new Promise((res) => setTimeout(res, delayMs * (attempt + 1)));
    }
  }
}

/**
 * Obtiene el catálogo completo de servicios AWS
 * Permite alternar entre 'prod' y 'local' con caché independiente
 */
export async function fetchAwsServicesCatalog(env = "prod", forceRefresh = false, { onRetry } = {}) {
  const apiBase = getApiBaseUrl(env);
  const cacheKey = `aws_catalog_data_${env}_v1`;
  const etagKey = `aws_catalog_etag_${env}_v1`;
  const isProd = env === "prod";

  const cachedDataStr = localStorage.getItem(cacheKey);
  const cachedEtag = localStorage.getItem(etagKey);

  let cachedData = null;
  if (cachedDataStr) {
    try {
      cachedData = JSON.parse(cachedDataStr);
    } catch {
      localStorage.removeItem(cacheKey);
      localStorage.removeItem(etagKey);
    }
  }

  const headers = {
    Accept: "application/json",
  };

  if (!forceRefresh && cachedEtag && cachedData) {
    headers["If-None-Match"] = cachedEtag;
  }

  try {
    const response = await fetchWithRetry(`${apiBase}/api/v1/services?limit=300`, {
      headers,
      retries: isProd ? 4 : 1,
      delayMs: isProd ? 2000 : 500,
      timeoutMs: isProd ? 25000 : 8000,
      onRetry,
    });

    // 304 Not Modified
    if (response.status === 304 && cachedData) {
      return {
        data: cachedData,
        fromCache: true,
        env,
        url: apiBase,
      };
    }

    if (!response.ok) {
      let problemDetail = null;
      try {
        problemDetail = await response.json();
      } catch {
        // En caso de que no sea JSON
      }
      throw new ApiError(response.status, problemDetail);
    }

    const data = await response.json();
    const newEtag = response.headers.get("etag");

    if (newEtag && data) {
      try {
        localStorage.setItem(etagKey, newEtag);
        localStorage.setItem(cacheKey, JSON.stringify(data));
      } catch (storageErr) {
        console.warn("No se pudo guardar catálogo en localStorage:", storageErr);
      }
    }

    return {
      data,
      fromCache: false,
      env,
      url: apiBase,
    };
  } catch (err) {
    if (cachedData) {
      console.warn(`Fallo de conexión a ${apiBase}, usando caché previa:`, err);
      return {
        data: cachedData,
        fromCache: true,
        stale: true,
        env,
        url: apiBase,
      };
    }
    throw err;
  }
}

/**
 * Obtiene la ficha técnica individual detallada de un servicio por su slug
 */
export async function fetchServiceBySlug(slug, env = "prod") {
  const apiBase = getApiBaseUrl(env);
  const response = await fetchWithRetry(`${apiBase}/api/v1/services/${encodeURIComponent(slug)}`);
  if (!response.ok) {
    const problemDetail = await response.json().catch(() => null);
    throw new ApiError(response.status, problemDetail);
  }
  return response.json();
}
