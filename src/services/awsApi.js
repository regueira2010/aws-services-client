const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://aws-services-api.onrender.com";
const CACHE_KEY = "aws_catalog_data_v1";
const ETAG_KEY = "aws_catalog_etag_v1";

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

/**
 * Función fetch resiliente con timeout y reintentos exponenciales para tolerar Cold Starts de Render
 */
async function fetchWithRetry(url, options = {}, retries = 2, delayMs = 3000) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      // Timeout holgado para Render (Cold Starts de hasta 35s)
      const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 35000);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      const isLastAttempt = attempt === retries;
      if (isLastAttempt) {
        if (err.name === "AbortError") {
          throw new ApiError(504, {
            title: "Tiempo de espera agotado",
            detail: "El servidor tardó demasiado en responder (posible Cold Start de Render).",
          });
        }
        throw err;
      }
      // Backoff
      await new Promise((res) => setTimeout(res, delayMs * (attempt + 1)));
    }
  }
}

/**
 * Obtiene el catálogo completo de servicios AWS (280 elementos)
 * Aprovecha ETag / If-None-Match para devolver respuesta instantánea (304) y cachear en localStorage
 */
export async function fetchAwsServicesCatalog(forceRefresh = false) {
  const cachedDataStr = localStorage.getItem(CACHE_KEY);
  const cachedEtag = localStorage.getItem(ETAG_KEY);

  let cachedData = null;
  if (cachedDataStr) {
    try {
      cachedData = JSON.parse(cachedDataStr);
    } catch {
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(ETAG_KEY);
    }
  }

  const headers = {
    Accept: "application/json",
  };

  if (!forceRefresh && cachedEtag && cachedData) {
    headers["If-None-Match"] = cachedEtag;
  }

  try {
    const response = await fetchWithRetry(`${API_BASE}/api/v1/services?limit=300`, {
      headers,
    });

    // 304 Not Modified: Retornamos los datos locales sin transferir el payload
    if (response.status === 304 && cachedData) {
      return {
        data: cachedData,
        fromCache: true,
      };
    }

    if (!response.ok) {
      let problemDetail = null;
      try {
        problemDetail = await response.json();
      } catch {
        // En caso de que no devuelva JSON
      }
      throw new ApiError(response.status, problemDetail);
    }

    const data = await response.json();
    const newEtag = response.headers.get("etag");

    if (newEtag && data) {
      try {
        localStorage.setItem(ETAG_KEY, newEtag);
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch (storageErr) {
        console.warn("No se pudo guardar catálogo en localStorage:", storageErr);
      }
    }

    return {
      data,
      fromCache: false,
    };
  } catch (err) {
    // Si falla la red pero tenemos datos locales en caché, los usamos como salvaguarda
    if (cachedData) {
      console.warn("Fallo de conexión, utilizando datos en caché local:", err);
      return {
        data: cachedData,
        fromCache: true,
        stale: true,
      };
    }
    throw err;
  }
}

/**
 * Obtiene la ficha técnica individual detallada de un servicio por su slug
 */
export async function fetchServiceBySlug(slug) {
  const response = await fetchWithRetry(`${API_BASE}/api/v1/services/${encodeURIComponent(slug)}`);
  if (!response.ok) {
    const problemDetail = await response.json().catch(() => null);
    throw new ApiError(response.status, problemDetail);
  }
  return response.json();
}

/**
 * Health check para monitorizar el estado de la API
 */
export async function checkApiHealth() {
  const response = await fetchWithRetry(`${API_BASE}/actuator/health`, { timeoutMs: 10000 });
  return response.ok;
}
