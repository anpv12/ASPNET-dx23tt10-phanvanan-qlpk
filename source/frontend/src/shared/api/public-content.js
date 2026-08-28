const cmsBaseUrl = (import.meta.env.VITE_CMS_URL ?? "").replace(/\/$/, "");

function endpoint(path) {
  return `${cmsBaseUrl}${path}`;
}

function resolveMediaUrl(value) {
  if (typeof value !== "string" || !value.startsWith("/")) return value;
  return cmsBaseUrl ? `${cmsBaseUrl}${value}` : value;
}

function resolveMedia(value) {
  if (Array.isArray(value)) return value.map(resolveMedia);
  if (!value || typeof value !== "object") return resolveMediaUrl(value);
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key, key === "url" ? resolveMediaUrl(entry) : resolveMedia(entry)]),
  );
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export async function request(path, options) {
  const response = await fetch(endpoint(path), options);
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || `CMS request failed: ${response.status}`;
    throw new HttpError(response.status, message);
  }
  return payload;
}

export async function fetchPublicContent(signal) {
  const payload = await request("/api/public/site-content", { signal });
  return resolveMedia(payload.data);
}

export async function fetchPublicPage(slug, signal) {
  const payload = await request(`/api/public/pages/${encodeURIComponent(slug)}`, { signal });
  return resolveMedia(payload.data);
}

export async function fetchPublicArticle(slug, signal) {
  const payload = await request(`/api/public/articles/${encodeURIComponent(slug)}`, { signal });
  return resolveMedia(payload.data);
}

export async function fetchBookingAvailability(signal) {
  const payload = await request("/api/public/booking/availability", { signal });
  return payload.data;
}

export async function submitAppointment(payload) {
  return request("/api/public/appointments", {
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
}
