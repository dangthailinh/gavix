import type { components } from "@gavix/api-contract";
export type Account = components["schemas"]["Account"];
export type Session = components["schemas"]["Session"];
export type Provider = components["schemas"]["Provider"];
export type Connection = components["schemas"]["Connection"];
export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (init.method && !["GET", "HEAD"].includes(init.method)) {
    const response = await fetch("/api/v1/auth/csrf", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!response.ok) throw new ApiError("CSRF_UNAVAILABLE", response.status);
    const csrf: { headerName: string; token: string } = await response.json();
    headers.set(csrf.headerName, csrf.token);
  }
  const response = await fetch(`/api/v1${path}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("gavix:session-expired"));
    }
    const problem = await response
      .json()
      .catch(() => ({ code: "SERVICE_UNAVAILABLE" }));
    throw new ApiError(problem.code ?? "REQUEST_FAILED", response.status);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}
