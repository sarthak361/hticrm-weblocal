import type { ApiResponse } from "./types";

export const GATEWAY_URL =
  process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:8080";
export const KEYCLOAK_TOKEN_URL =
  process.env.NEXT_PUBLIC_KEYCLOAK_TOKEN_URL ||
  "http://localhost:8180/realms/hti/protocol/openid-connect/token";
export const KEYCLOAK_CLIENT_ID =
  process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || "hticrm-web";
export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8082/wss";

const TOKEN_KEY = "hticrm_access_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  code: string;
  errors?: Array<{ field: string; message: string }> | null;

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    errors?: Array<{ field: string; message: string }> | null
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | null | undefined>;
  skipAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, skipAuth, headers, ...init } = options;
  const url = new URL(`${GATEWAY_URL}${path.startsWith("/") ? path : `/${path}`}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const finalHeaders = new Headers(headers);
  if (!skipAuth) {
    const token = getStoredToken();
    if (token) {
      finalHeaders.set("Authorization", `Bearer ${token}`);
    }
  }
  const isFormData = init.body instanceof FormData;
  if (!isFormData && init.body && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }

  const res = await fetch(url.toString(), {
    ...init,
    headers: finalHeaders,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let json: ApiResponse<T> | null = null;
  try {
    json = text ? (JSON.parse(text) as ApiResponse<T>) : null;
  } catch {
    if (!res.ok) {
      throw new ApiError(res.statusText || "Request failed", res.status);
    }
  }

  if (!res.ok || (json && json.success === false)) {
    const fieldMsg =
      json?.errors && json.errors.length > 0
        ? json.errors.map((e) => `${e.field}: ${e.message}`).join(", ")
        : null;
    throw new ApiError(
      fieldMsg || json?.message || `HTTP ${res.status}`,
      res.status,
      json?.code || `HTTP_${res.status}`,
      json?.errors
    );
  }

  if (json && "data" in json) {
    return json.data;
  }
  return json as unknown as T;
}

export const api = {
  get: <T>(path: string, params?: RequestOptions["params"]) =>
    apiRequest<T>(path, { method: "GET", params }),
  post: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
  upload: <T>(path: string, formData: FormData) =>
    apiRequest<T>(path, { method: "POST", body: formData }),
};
