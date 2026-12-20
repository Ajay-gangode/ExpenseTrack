// All communication with the backend lives here, so components never call fetch directly.
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export class ApiRequestError extends Error {
  constructor(message, { status, errors } = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.errors = errors || []; // [{ field, message }] from server-side validation
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiRequestError('Cannot reach the server. Check that the backend is running and try again.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON response; handled below.
  }

  if (!response.ok || !payload || payload.success === false) {
    throw new ApiRequestError(payload?.message || `Request failed (status ${response.status})`, {
      status: response.status,
      errors: payload?.errors,
    });
  }
  return payload.data;
}

export function getTransactions(filters = {}, signal) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(`/transactions${query ? `?${query}` : ''}`, { signal });
}

export const getSummary = (signal) => request('/summary', { signal });
export const createTransaction = (data) => request('/transactions', { method: 'POST', body: data });
export const updateTransaction = (id, data) => request(`/transactions/${id}`, { method: 'PUT', body: data });
export const deleteTransaction = (id) => request(`/transactions/${id}`, { method: 'DELETE' });
