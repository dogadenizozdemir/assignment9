const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export const TOKEN_STORAGE_KEY = "readinglist_token";

let currentToken = null;
try {
  currentToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
} catch {
  currentToken = null;
}

let unauthorizedHandler = null;

export function setAuthToken(token) {
  currentToken = token || null;
}

export function getAuthToken() {
  return currentToken;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
}

export async function request(path, { method = "GET", body, signal } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const tokenSent = Boolean(currentToken);
  if (tokenSent) {
    headers["Authorization"] = `Bearer ${currentToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const rawTotal = response.headers.get("X-Total-Count");
  const totalCount = rawTotal !== null ? Number(rawTotal) : null;

  if (response.status === 204) {
    return { data: null, totalCount };
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { error: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && tokenSent && unauthorizedHandler) {
      unauthorizedHandler();
    }

    const err = new Error(payload?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.details = Array.isArray(payload?.details) ? payload.details : [];
    throw err;
  }

  return { data: payload, totalCount };
}