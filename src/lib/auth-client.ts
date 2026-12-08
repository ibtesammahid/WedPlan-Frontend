"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

/**
 * Better Auth client.
 *
 * Requests go to this app's own origin, and next.config.ts proxies /api/auth/*
 * to the Express server. That makes the session and OAuth state cookies
 * first-party, so Google sign-in works even when third-party cookies are
 * blocked. The jwtClient plugin lets us request a JWT for protected API calls.
 */
const authBaseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  baseURL: authBaseURL,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
});
