export const API_CONFIG = {
  useMock: import.meta.env.VITE_USE_MOCK !== 'false',
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000/api/v1',
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let inMemoryCsrfToken: string | null = null;

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return inMemoryCsrfToken;
  const match = document.cookie.match(/(?:^|;\s*)pp_csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : inMemoryCsrfToken;
}

function captureCsrfHeader(response: Response): void {
  const headerToken = response.headers.get('X-CSRF-Token');
  if (headerToken) {
    inMemoryCsrfToken = headerToken;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptSessionRefresh(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const url = `${API_CONFIG.baseUrl.replace(/\/$/, '')}/auth/refresh`;
      const csrf = readCsrfCookie();
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: csrf ? { 'X-CSRF-Token': csrf } : undefined,
      });
      captureCsrfHeader(res);
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  allowRetry = true,
): Promise<T> {
  const url = `${API_CONFIG.baseUrl.replace(/\/$/, '')}${endpoint}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const method = (options.method || 'GET').toUpperCase();
  const csrf = !['GET', 'HEAD', 'OPTIONS'].includes(method) ? readCsrfCookie() : null;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  let response: Response;
  try {
    response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      `Cannot reach PathPilot API at ${API_CONFIG.baseUrl}. Ensure backend and PostgreSQL are running.`,
      0,
      'NETWORK_ERROR',
    );
  }

  captureCsrfHeader(response);
  if (endpoint === '/auth/logout' && response.ok) {
    inMemoryCsrfToken = null;
  }

  if (
    response.status === 401 &&
    allowRetry &&
    !endpoint.startsWith('/auth/login') &&
    !endpoint.startsWith('/auth/register') &&
    !endpoint.startsWith('/auth/refresh') &&
    !endpoint.startsWith('/auth/session')
  ) {
    const refreshed = await attemptSessionRefresh();
    if (refreshed) {
      return apiRequest<T>(endpoint, options, false);
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as {
        message?: string;
        detail?: string;
        code?: string;
      };
      message = errBody.message || errBody.detail || message;
      throw new ApiError(message, response.status, errBody.code);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(message, response.status);
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function simulateNetworkDelay<T>(payload: T, ms = 180): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(payload), ms);
  });
}
