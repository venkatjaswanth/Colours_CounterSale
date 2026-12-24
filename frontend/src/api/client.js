const envUrl = import.meta.env.VITE_API_URL;
const isDeployedHost =
  import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

const API_BASE_URL = isDeployedHost
  ? '/api'
  : envUrl || 'http://localhost:5000/api';

let authToken = sessionStorage.getItem('pos_access_token') || '';
let refreshToken = sessionStorage.getItem('pos_refresh_token') || '';
let onUnauthorizedCallback = null;
let refreshPromise = null;

export function setApiAuthTokens(access, refresh) {
  authToken = access || '';
  if (authToken) {
    sessionStorage.setItem('pos_access_token', authToken);
  } else {
    sessionStorage.removeItem('pos_access_token');
  }

  if (refresh !== undefined) {
    refreshToken = refresh || '';
    if (refreshToken) {
      sessionStorage.setItem('pos_refresh_token', refreshToken);
    } else {
      sessionStorage.removeItem('pos_refresh_token');
    }
  }
}

export function clearApiAuthTokens() {
  setApiAuthTokens('', '');
}

export function getApiAuthToken() {
  return authToken;
}

export function setOnUnauthorized(cb) {
  onUnauthorizedCallback = cb;
}

async function tryRefreshAccessToken() {
  if (!refreshToken) return false;
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data.accessToken) return false;
      setApiAuthTokens(data.accessToken, data.refreshToken || refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(path, options = {}, _retried = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (
    response.status === 401 &&
    !_retried &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/refresh')
  ) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      return apiRequest(path, options, true);
    }
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (
      response.status === 401 &&
      onUnauthorizedCallback &&
      !path.startsWith('/auth/login') &&
      !path.startsWith('/auth/refresh')
    ) {
      onUnauthorizedCallback();
    }
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}
