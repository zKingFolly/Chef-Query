export class ApiError extends Error {
  constructor(message, { status = 500, code = 'SERVER_ERROR', fields } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: options.body instanceof FormData
        ? options.headers
        : { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ApiError('We could not reach Chef Query. Check your connection and try again.', { status: 503, code: 'NETWORK_ERROR' });
  }
  if (response.status === 204) return undefined;
  let payload = {};
  try { payload = await response.json(); } catch { /* use the stable fallback below */ }
  if (!response.ok) throw new ApiError(payload.message || 'Something went wrong. Please try again.', {
    status: response.status, code: payload.code || 'SERVER_ERROR', fields: payload.fields,
  });
  return payload;
}
