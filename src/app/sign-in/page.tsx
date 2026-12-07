"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Heart, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers";
import { API_URL, ROLE_HOME } from "@/lib/constants";
import Button from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import type { User } from "@/types";

interface SignInFormState {
  email: string;
  password: string;
}

/** Turn a Better Auth OAuth error code into a message a visitor can act on. */
function oauthErrorMessage(code: string | null): string {
  switch (code) {
    case "state_mismatch":
    case "state_not_found":
      return "Google sign-in expired or was blocked. Please try again and finish on Google's page without a long pause.";
    case "access_denied":
      return "Google sign-in was cancelled.";
    case "invalid_code":
      return "Google sign-in could not be completed. Please try again.";
    default:
      return "Google sign-in could not be completed. Please try again.";
  }
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refetch } = useAuth();
  const rawNext = searchParams.get("next");
  // Only allow local paths so a crafted ?next= link cannot send users off-site.
  const next =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.includes("\\")
      ? rawNext
      : null;

  const [form, setForm] = useState<SignInFormState>({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  // Surface OAuth failures (for example an expired Google state) when OAuth
  // sends the visitor back to /sign-in?error=...
  const [error, setError] = useState(() => {
    const oauthError = searchParams.get("error");
    return oauthError ? oauthErrorMessage(oauthError) : "";
  });

  function update<Field extends keyof SignInFormState>(
    field: Field,
    value: SignInFormState[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Enter your email and password.");
      return;
    }

    setLoading(true);

    // A network failure (for example, the Express API is not running) throws
    // here instead of returning an authError. Show a useful message.
    let result: Awaited<ReturnType<typeof authClient.signIn.email>>;
    try {
      result = await authClient.signIn.email({
        email: form.email.trim(),
        password: form.password,
      });
    } catch {
      setLoading(false);
      const message = `Could not reach the WedPlan API at ${API_URL}. Make sure the backend is running and try again.`;
      setError(message);
      toast.error(message);
      return;
    }

    const { data, error: authError } = result;

    if (authError) {
      setLoading(false);
      const message = authError.message || "Email or password is incorrect.";
      setError(message);
      toast.error(message);
      return;
    }

    await refetch();

    // Prefer the fresh session so we redirect using the latest role.
    const session = await authClient.getSession();
    const user =
      (session?.data?.user as unknown as User | undefined) ??
      (data?.user as unknown as User | undefined);

    if (user?.isBlocked) {
      toast.error("This account has been blocked. Please contact support.");
      await authClient.signOut();
      setLoading(false);
      return;
    }

    toast.success(`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}!`);
    router.replace(next || (user && ROLE_HOME[user.role]) || "/");
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    const { error: authError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/auth/callback`,
      errorCallbackURL: `${window.location.origin}/sign-in`,
    });

    if (authError) {
      setGoogleLoading(false);
      toast.error(authError.message || "Google sign-in is not available right now.");
    }
  }

  return (
    <div className="grid min-h-[calc(100dvh-5rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sign-in-wedding.jpg"
          alt="Wedding table styled with flowers"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-cream">
          <Heart className="size-7 text-rose-light" fill="currentColor" />
          <h2 className="mt-4 max-w-md font-display text-4xl leading-tight">
            Welcome back to the calm side of wedding planning.
          </h2>
          <p className="mt-3 max-w-sm text-sm text-cream/75">
            Your bookings, vendors and plans are right where you left them.
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center justify-center px-5 py-12 sm:px-10"
      >
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex items-center gap-2 font-display text-3xl lg:hidden">
            Wed<span className="-ml-2 text-rose">Plan</span>
          </Link>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-rose lg:mt-0">
            Sign in
          </p>
          <h1 className="mt-3 font-display text-4xl">Good to see you</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Enter your details to access your dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <Field label="Email address" htmlFor="email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="pl-10"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                />
              </div>
            </Field>

            <Field label="Password" htmlFor="password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Your password"
                  className="pl-10"
                  value={form.password}
                  onChange={(event) => update("password", event.target.value)}
                />
              </div>
            </Field>

            {error && (
              <p className="rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" loading={loading}>
              Sign in <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-soft">
            <span className="h-px flex-1 bg-line" />
            or continue with
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading}
            className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-line bg-white text-sm font-medium transition hover:border-rose/40 disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
                <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.7-4.9H1.3v3.1A12 12 0 0 0 12 24Z" />
                <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
                <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
              </svg>
            )}
            Google
          </button>

          <p className="mt-8 text-center text-sm text-ink-soft">
            New to WedPlan?{" "}
            <Link href="/sign-up" className="font-medium text-rose-dark hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SignInForm />
    </Suspense>
  );
}
