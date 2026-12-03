"use client";

// TODO (Backend API): Set NEXT_PUBLIC_API_URL to your deployed Express API. All calls below go through api().
import { authClient } from "./auth-client";
import { API_URL } from "./constants";
import type { ApiResponse } from "@/types";

/**
 * Fetch helper for the Express API.
 *
 * The browser holds a Better Auth session cookie. Before calling the API we
 * exchange that session for a JWT and send it in the Authorization header.
 * The token is cached for a few minutes to avoid an extra request each time.
 */

let cachedToken: string | null = null;
let cachedUntil = 0;

export function clearTokenCache(): void {
  cachedToken = null;
  cachedUntil = 0;
}

// TODO (Backend API): This exchanges the Better Auth session cookie for a JWT. If you swap auth providers, replace this token exchange and keep the Bearer header.
async function getToken(): Promise<string | null> {
  if (cachedToken && Date.now() < cachedUntil) return cachedToken;

  try {
    const { data } = await authClient.token();
    if (data?.token) {
      cachedToken = data.token;
      cachedUntil = Date.now() + 10 * 60 * 1000;
      return cachedToken;
    }
  } catch {
    // Not signed in, or the token endpoint is unavailable.
  }

  return null;
}

/**
 * The JWT is also needed by same-origin Next.js route handlers (for example
 * /api/checkout_session), which forward it to the Express API.
 */
export async function getAuthToken(): Promise<string | null> {
  return getToken();
}

export interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  retry?: boolean;
}

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {}, retry = true } = options;
  const token = await getToken();
  const isFormData = body instanceof FormData;

  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const data: unknown = await response.json().catch(() => null);

  // A stale JWT can be refreshed once by re-reading the session.
  if (response.status === 401 && retry && token) {
    clearTokenCache();
    return api<T>(path, { ...options, retry: false });
  }

  if (!response.ok) {
    const message =
      getMessage(data) ||
      (response.status === 403
        ? "You do not have permission to do that."
        : "Something went wrong. Please try again.");
    throw new ApiError(message, response.status, getDetails(data));
  }

  return data as T;
}

/** Upload an image to the backend, which forwards it to ImgBB. */
// TODO (Backend API): This upload forwards to your /api/uploads endpoint (ImgBB). Wire your own storage here if needed.
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(getMessage(data) || "Image upload failed.", response.status, getDetails(data));
  }

  return (data as ApiResponse<{ url: string }>).data.url;
}

function getMessage(data: unknown): string | undefined {
  if (typeof data !== "object" || data === null || !("message" in data)) return undefined;
  return typeof data.message === "string" ? data.message : undefined;
}

function getDetails(data: unknown): unknown {
  if (typeof data !== "object" || data === null || !("details" in data)) return undefined;
  return data.details;
}

export { API_URL };
