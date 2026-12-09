const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) { super(message); }
}

type Opts = Omit<RequestInit, "body"> & { json?: unknown; params?: Record<string, string | number | boolean | undefined | null> };

/** Single entry point to the backend. The backend is the source of truth for every value shown. */
export async function api<T>(path: string, { json, params, headers, ...rest }: Opts = {}): Promise<T> {
  const entries = Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== "");
  const qs = entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))}` : "";
  const res = await fetch(`${BASE}/api/v1${path}${qs}`, {
    credentials: "include",
    headers: { Accept: "application/json", ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : undefined,
    ...rest,
  });
  if (!res.ok) {
    let body: { message?: string; details?: unknown } | null = null;
    try { body = await res.json(); } catch { /* non-JSON error */ }
    throw new ApiError(res.status, body?.message ?? `Request failed (${res.status})`, body?.details);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const apiUrl = (path: string) => `${BASE}/api/v1${path}`;
