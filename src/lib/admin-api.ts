"use client";

/**
 * Browser-side API client for the back office. Talks to the Express API
 * through the same-origin `/api` rewrite (see next.config.ts) so the
 * httpOnly session cookie is sent automatically.
 */

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;
  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

function qs(query?: Query) {
  if (!query) return "";
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  }
  const str = s.toString();
  return str ? `?${str}` : "";
}

async function request<T>(
  method: string,
  path: string,
  opts: { body?: unknown; query?: Query } = {},
): Promise<T> {
  const res = await fetch(`/api${path}${qs(opts.query)}`, {
    method,
    credentials: "include",
    headers: opts.body ? { "content-type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });

  if (res.status === 401 && typeof window !== "undefined" && !window.location.pathname.startsWith("/admin/login")) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
    throw new ApiError(401, "Session expired");
  }

  const text = await res.text();
  const json = text ? (JSON.parse(text) as Record<string, unknown>) : {};

  if (!res.ok) {
    const err = (json.error ?? {}) as { message?: string; code?: string; details?: unknown };
    throw new ApiError(res.status, err.message ?? `Request failed (${res.status})`, err.code, err.details);
  }
  return json as T;
}

export const adminApi = {
  get: <T,>(path: string, query?: Query) => request<T>("GET", path, { query }),
  post: <T,>(path: string, body?: unknown) => request<T>("POST", path, { body }),
  patch: <T,>(path: string, body?: unknown) => request<T>("PATCH", path, { body }),
  del: <T,>(path: string) => request<T>("DELETE", path),
};

interface CloudinaryResult {
  secure_url: string;
  public_id: string;
}

export async function uploadToCloudinary(
  file: File,
  folder: "projects" | "promotions" | "clients" | "invoices" | "misc" = "projects",
): Promise<CloudinaryResult> {
  const sign = await request<{
    data: { timestamp: number; signature: string; apiKey: string; cloudName: string; folder: string; uploadUrl: string };
  }>("POST", "/admin/media/sign", { body: { folder } });
  const { timestamp, signature, apiKey, cloudName, folder: signedFolder, uploadUrl } = sign.data;

  const form = new FormData();
  form.append("file", file);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("api_key", apiKey);
  form.append("folder", signedFolder);

  const res = await fetch(uploadUrl, { method: "POST", body: form });
  if (!res.ok) {
    const text = await res.text().catch(() => "upload failed");
    throw new Error(`Cloudinary upload failed: ${text.slice(0, 200)}`);
  }
  return (await res.json()) as CloudinaryResult;
}

export interface Envelope<T> {
  data: T;
}
export interface ListEnvelope<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    pageCount: number;
    statusCounts?: Record<string, number>;
  };
}
