const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function api(path, { method = 'GET', body, token, formData } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  // Don't set Content-Type for FormData; browser sets boundary.
  if (!formData) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: formData ? body : (body ? JSON.stringify(body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.message || 'Something went wrong';
    const err = new Error(msg);
    err.status = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}
