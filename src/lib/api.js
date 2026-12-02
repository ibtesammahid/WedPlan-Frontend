"use client";

import { authClient } from "./auth-client";
import { API_URL } from "./constants";

/**
 * Fetch helper for the Express API.
 *
 * The browser holds a Better Auth session cookie. Before calling the API we
 * exchange that session for a JWT and send it in the Authorization header.
 * The token is cached for a few minutes to avoid an extra request each time.
 */

let cachedToken = null;
let cachedUntil = 0;

export function clearTokenCache() {
  cachedToken = null;
  cachedUntil = 0;
}

async function getToken() {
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

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function api(path, options = {}) {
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

  const data = await response.json().catch(() => null);

  // A stale JWT can be refreshed once by re-reading the session.
  if (response.status === 401 && retry && token) {
    clearTokenCache();
    return api(path, { ...options, retry: false });
  }

  if (!response.ok) {
    const message =
      data?.message ||
      (response.status === 403
        ? "You do not have permission to do that."
        : "Something went wrong. Please try again.");
    throw new ApiError(message, response.status, data?.details);
  }

  return data;
}

/** Upload an image to the backend, which forwards it to ImgBB. */
export async function uploadImage(file) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.message || "Image upload failed.", response.status, data?.details);
  }

  return data.data.url;
}

export { API_URL };
