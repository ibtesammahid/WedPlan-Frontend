"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { API_URL } from "./constants";

/**
 * Better Auth client.
 * baseURL points to the Express server where Better Auth is mounted.
 * The jwtClient plugin lets us request a JWT for protected API calls.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include", // send the session cookie cross-origin
  },
});
