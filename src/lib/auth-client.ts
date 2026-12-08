"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

/**
 * Better Auth client.
 *
 * Auth requests go to this app's own origin; next.config.ts proxies them to
 * the Express server. The cookies are then first-party and survive browsers
 * that block third-party cookies. The jwtClient plugin provides the JWT used
 * for protected business API calls.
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
