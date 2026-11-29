const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function request(path, { method = "GET", body, signal } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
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
    const err = new Error(payload?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.details = Array.isArray(payload?.details) ? payload.details : [];
    throw err;
  }

  return { data: payload, totalCount };
}