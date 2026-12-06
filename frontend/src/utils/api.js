// Sloj za komunikaciju sa backendom (ugovor iz sekcije 9)
// Kada je VITE_API_URL podešen i server aktivan, koristi fetch; u suprotnom radi sa lokalnim seed stanjem.

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function apiRequest(path, options = {}) {
  if (!API_BASE) {
    throw new Error('Offline mock režim');
  }
  const token = localStorage.getItem('pt_token');
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await res.json();
  if (!res.ok) {
    throw data;
  }
  return data;
}
