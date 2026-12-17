export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'caresync_jwt_token';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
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
}

export async function apiFetch<T = unknown>(path: string, options: FetchOptions = {}): Promise<T> {
  const { auth = true, headers: customHeaders, body, ...rest } = options;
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

  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  let res = await fetch(url, {
    ...rest,
    headers,
    body,
    credentials: 'include',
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

  return data as T;
}
