const origin = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function apiUrl(path) {
  return origin + path;
}

export function authHeaders() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem('afa_auth_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.token) {
          return { Authorization: `Bearer ${parsed.token}` };
        }
      }
    } catch {}
  }
  return {};
}
