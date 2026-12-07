const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
const TOKEN_KEY = 'pt_token';

export function toApiCase(value) {
  if (Array.isArray(value)) return value.map(toApiCase);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
        toApiCase(item)
      ])
    );
  }
  return value;
}

export function fromApiCase(value) {
  if (Array.isArray(value)) return value.map(fromApiCase);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()),
        fromApiCase(item)
      ])
    );
  }
  return value;
}

export async function apiRequest(path, options = {}) {
  if (!API_BASE) {
    throw new Error('Nedostaje VITE_API_URL. Podesite frontend/.env prema .env.example.');
  }

  const token = localStorage.getItem(TOKEN_KEY);
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    },
    body: options.body ? JSON.stringify(toApiCase(options.body)) : undefined
  });
  const payload = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = fromApiCase(payload || {});
    throw Object.assign(new Error(error.error || 'Zahtev nije uspeo.'), error, {
      status: response.status
    });
  }
  return fromApiCase(payload);
}

export const authToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};
