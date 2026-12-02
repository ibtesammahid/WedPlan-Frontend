"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { Toaster } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import type { AuthContextValue, User } from "@/types";

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <Providers>");
  return context;
}

interface ProvidersProps {
  children: ReactNode;
}

/**
 * Keeps the signed-in user in one place so the navbar, guards and pages all
 * update immediately after login/logout.
 */
export default function Providers({ children }: ProvidersProps) {
  // TODO (Backend API): Better Auth session state lives here; replace refetch/signOut if you use another auth provider.
  const { data, isPending, refetch } = authClient.useSession();
  const user = (data?.user as User | undefined) ?? null;

  const signOut = useCallback(async (): Promise<void> => {
    clearTokenCache();
    await authClient.signOut();
    await refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isPending, refetch, signOut }),
    [user, isPending, refetch, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            fontFamily: "var(--font-inter)",
            borderRadius: "0.9rem",
          },
        }}
      />
    </AuthContext.Provider>
  );
}
