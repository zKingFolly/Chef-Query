// Helpers shared by mock services. Phase 2 replaces the services' internals with
// real fetch calls; ApiError keeps the same shape so UI error handling is unchanged.

const FAIL_RATE = Number(import.meta.env?.VITE_MOCK_FAIL_RATE || 0);

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'SERVER_ERROR', fields } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields; // optional { fieldName: message } for form errors
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Simulates network latency and (optionally) random failures. */
export async function simulateRequest({ latency = [250, 700], canFail = true } = {}) {
  const [min, max] = latency;
  await sleep(min + Math.random() * (max - min));
  if (canFail && FAIL_RATE > 0 && Math.random() < FAIL_RATE) {
    throw new ApiError('We could not reach Chef Query. Check your connection and try again.', {
      status: 503,
      code: 'NETWORK_ERROR',
    });
  }
}

export function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function removeStore(key) {
  localStorage.removeItem(key);
}

export function createId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
