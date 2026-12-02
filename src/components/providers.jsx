"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { Toaster } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <Providers>");
  return context;
}

/**
 * Keeps the signed-in user in one place so the navbar, guards and pages all
 * update immediately after login/logout.
 */
export default function Providers({ children }) {
  const { data, isPending, refetch } = authClient.useSession();
  const user = data?.user ?? null;

  const signOut = useCallback(async () => {
    clearTokenCache();
    await authClient.signOut();
    await refetch();
  }, [refetch]);

  const value = useMemo(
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
