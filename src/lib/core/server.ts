import "server-only";

import { headers } from "next/headers";
import { API_URL } from "@/lib/constants";
import type { User } from "@/types";

/**
 * Read the Better Auth session on the Next.js server.
 *
 * WedPlan keeps Better Auth in the Express API, not in Next.js. Instead of
 * creating a second auth instance (which would need the database credentials
 * in the frontend), we forward the incoming browser cookie to the Express
 * /api/auth/get-session endpoint. That way Server Components and route
 * handlers see exactly the same session as the browser.
 */

export interface ServerSession {
  user: User;
  session: {
    id: string;
    expiresAt: string | Date;
  };
}

export async function getSession(): Promise<ServerSession | null> {
  const cookie = (await headers()).get("cookie");

  if (!cookie) return null;

  try {
    const response = await fetch(`${API_URL}/api/auth/get-session`, {
      method: "GET",
      headers: { cookie },
      cache: "no-store",
    });

    if (!response.ok) return null;

    return (await response.json()) as ServerSession | null;
  } catch {
    // The API is unreachable or the session is invalid.
    return null;
  }
}
