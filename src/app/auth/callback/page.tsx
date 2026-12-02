"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers";
import { ROLE_HOME } from "@/lib/constants";
import PageLoader from "@/components/ui/page-loader";
import { buttonClasses } from "@/components/ui/button";
import type { User } from "@/types";

/** Landing page after Google sign-in. The session cookie is already set. */
export default function AuthCallbackPage() {
  const router = useRouter();
  const { refetch } = useAuth();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      await refetch();
      const { data } = await authClient.getSession();
      const user = data?.user as unknown as User | undefined;

      if (cancelled) return;

      if (user) {
        if (user.isBlocked) {
          await authClient.signOut();
          router.replace("/sign-in?blocked=1");
          return;
        }
        router.replace(ROLE_HOME[user.role] || "/");
      } else {
        setFailed(true);
      }
    }

    finish();
    return () => {
      cancelled = true;
    };
  }, [refetch, router]);

  if (failed) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-3xl">We could not complete that sign in</h1>
        <p className="mt-2 max-w-md text-sm text-ink-soft">
          The Google sign-in may have been cancelled, or Google OAuth is not configured yet.
        </p>
        <Link href="/sign-in" className={buttonClasses({ size: "md", className: "mt-6" })}>
          Back to sign in
        </Link>
      </div>
    );
  }

  return <PageLoader label="Finishing sign in…" />;
}
