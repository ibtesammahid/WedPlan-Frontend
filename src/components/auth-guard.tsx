"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers";
import PageLoader from "@/components/ui/page-loader";
import type { Role } from "@/types";

interface RequireAuthProps {
  children: ReactNode;
  roles?: Role[];
}

/**
 * Client-side route guard. The Express API also verifies roles and blocked
 * status on every request, so this is only the UX layer.
 */
export default function RequireAuth({ children, roles }: RequireAuthProps) {
  const { user, isPending, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const role = user?.role;
  const blocked = Boolean(user?.isBlocked);
  const wrongRole = Boolean(user && roles && (!role || !roles.includes(role)));

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const next = encodeURIComponent(pathname);
      router.replace(`/sign-in?next=${next}`);
      return;
    }

    if (!blocked && wrongRole) {
      router.replace("/dashboard");
    }
  }, [isPending, user, blocked, wrongRole, router, pathname]);

  if (isPending) return <PageLoader label="Checking your session…" />;
  if (!user) return <PageLoader label="Redirecting to sign in…" />;

  if (blocked) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md rounded-3xl border border-rose/20 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-light text-rose-dark">
            <ShieldAlert className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl">Your account is blocked</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Access to protected features has been paused. Please contact the WedPlan team at{" "}
            <a className="font-medium text-rose-dark" href="mailto:support@wedplan.com">
              support@wedplan.com
            </a>{" "}
            if you think this is a mistake.
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.replace("/sign-in");
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink/90"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  if (wrongRole) return <PageLoader label="Redirecting to your dashboard…" />;

  return <>{children}</>;
}
