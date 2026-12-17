export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'caresync_jwt_token';

// In-memory token cache (avoids repeated synchronous localStorage reads)
let memoryToken: string | null | undefined = undefined;

// Client-side GET response cache + in-flight request deduplication for public read endpoints
const publicResponseCache = new Map<string, { data: unknown; expiresAt: number }>();
const inflightRequests = new Map<string, Promise<unknown>>();
const PUBLIC_CACHE_TTL_MS = 30_000;

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  if (memoryToken !== undefined) return memoryToken;
  try {
    memoryToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    return memoryToken;
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  memoryToken = token;
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearPublicApiCache() {
  publicResponseCache.clear();
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 500, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface FetchOptions extends RequestInit {
  auth?: boolean;
  cacheTtlMs?: number;
}

export async function apiFetch<T = unknown>(path: string, options: FetchOptions = {}): Promise<T> {
  const { auth = true, cacheTtlMs = PUBLIC_CACHE_TTL_MS, headers: customHeaders, body, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  // Deduplicate & serve fresh in-memory cache for public GET requests
  const isCacheablePublicGet = !auth && method === 'GET' && typeof window !== 'undefined' && cacheTtlMs > 0;
  if (isCacheablePublicGet) {
    const cached = publicResponseCache.get(url);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    const existingPromise = inflightRequests.get(url);
    if (existingPromise) {
      return existingPromise as Promise<T>;
    }
  }

  const runFetch = async (): Promise<T> => {
    const headers = new Headers(customHeaders);

    if (!(body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (auth) {
      const token = getStoredToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    let res = await fetch(url, {
      ...rest,
      method,
      headers,
      body,
      credentials: rest.credentials ?? (auth ? 'include' : 'omit'),
    });

    // Auto-refresh JWT from active BetterAuth cookie if token expired
    if (res.status === 401 && auth && !path.includes('/auth-token/exchange')) {
      const exchangeRes = await fetch(`${API_BASE_URL}/api/auth-token/exchange`, {
        method: 'POST',
        credentials: 'include',
      });
      if (exchangeRes.ok) {
        const exchangeData = await exchangeRes.json();
        if (exchangeData?.token) {
          setStoredToken(exchangeData.token);
          headers.set('Authorization', `Bearer ${exchangeData.token}`);
          res = await fetch(url, {
            ...rest,
            method,
            headers,
            body,
            credentials: 'include',
          });
        }
      }
    }

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();

    if (!res.ok) {
      const msg =
        typeof data === 'object' && data && 'message' in data
          ? String((data as { message: unknown }).message)
          : `Request failed with status ${res.status}`;
      const code =
        typeof data === 'object' && data && 'code' in data
          ? String((data as { code: unknown }).code)
          : 'REQUEST_FAILED';
      throw new ApiError(msg, res.status, code);
    }

    if (isCacheablePublicGet) {
      if (publicResponseCache.size > 60) {
        const firstKey = publicResponseCache.keys().next().value;
        if (firstKey) publicResponseCache.delete(firstKey);
      }
      publicResponseCache.set(url, { data, expiresAt: Date.now() + cacheTtlMs });
    } else if (method !== 'GET') {
      publicResponseCache.clear();
    }

    return data as T;
  };

  if (isCacheablePublicGet) {
    const promise = runFetch().finally(() => {
      inflightRequests.delete(url);
    });
    inflightRequests.set(url, promise);
    return promise;
  }

  return runFetch();
}
