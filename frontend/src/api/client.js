const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let authToken = sessionStorage.getItem('pos_access_token') || '';
let onUnauthorizedCallback = null;

export function setApiAuthToken(token) {
  authToken = token || '';
  if (authToken) {
    sessionStorage.setItem('pos_access_token', authToken);
  } else {
    sessionStorage.removeItem('pos_access_token');
  }
}

export function getApiAuthToken() {
  return authToken;
}

export function setOnUnauthorized(cb) {
  onUnauthorizedCallback = cb;
}

export async function apiRequest(path, options = {}) {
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

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && onUnauthorizedCallback && !path.startsWith('/auth/login')) {
      onUnauthorizedCallback();
    }
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}
