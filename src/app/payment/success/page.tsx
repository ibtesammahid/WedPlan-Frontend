"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Crown,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import PageLoader from "@/components/ui/page-loader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { CheckoutStatus } from "@/types";

const POLL_INTERVAL = 3000;
const MAX_ATTEMPTS = 10;

type CheckoutPhase = "checking" | "success" | "failed" | "error" | "waiting";

interface CheckoutStatusResponse {
  data: CheckoutStatus;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const isDemo = Boolean(sessionId?.startsWith("demo_"));
  const { refetch } = useAuth();

  // Keep the latest refetch in a ref so the polling effect does not restart.
  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  const [phase, setPhase] = useState<CheckoutPhase>("checking");
  const [details, setDetails] = useState<CheckoutStatus | null>(null);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  // Poll GET /subscriptions/checkout/:sessionId until the server confirms the
  // transaction. The redirect alone must never grant Premium.
  useEffect(() => {
    if (!sessionId) return;

    const checkoutSessionId = sessionId;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    async function checkStatus(): Promise<void> {
      // Let the effect finish before updating state, which keeps React calm.
      await Promise.resolve();
      if (cancelled) return;

      attempt += 1;
      setAttempts(attempt);

      try {
        const result = await api<CheckoutStatusResponse>(
          `/subscriptions/checkout/${checkoutSessionId}`,
        );
        if (cancelled) return;

        setDetails(result.data);
        setError("");

        if (result.data.status === "success") {
          setPhase("success");
          // Refresh the session so the premium badge appears across the site.
          const refresh = refetchRef.current?.();
          if (refresh && typeof (refresh as Promise<unknown>).catch === "function") {
            (refresh as Promise<unknown>).catch(() => {});
          }
          return;
        }

        if (result.data.status === "failed") {
          setPhase("failed");
          return;
        }
      } catch (err) {
        if (cancelled) return;

        const apiError = err as { status?: number; message?: string };

        // A missing/forbidden session cannot be fixed by waiting.
        if (apiError.status === 401 || apiError.status === 403 || apiError.status === 404) {
          setError(apiError.message || "We could not find this payment session.");
          setPhase("error");
          return;
        }

        setError(apiError.message || "We could not reach the payment server.");
      }

      if (cancelled) return;

      if (attempt < MAX_ATTEMPTS) {
        timer = setTimeout(checkStatus, POLL_INTERVAL);
      } else {
        setPhase("waiting");
      }
    }

    checkStatus();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, refreshKey]);

  function retry(): void {
    setPhase("checking");
    setDetails(null);
    setError("");
    setAttempts(0);
    setRefreshKey((key) => key + 1);
  }

  if (!sessionId) {
    return (
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream-dark text-ink-soft">
            <AlertCircle className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl">No payment session found</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            This link does not include a checkout session. If you just finished a payment, open
            your subscription page to see the latest plan.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/dashboard/vendor/subscription" className={buttonClasses()}>
              View subscription
            </Link>
            <Link
              href="/dashboard/vendor"
              className={buttonClasses({ variant: "outline" })}
            >
              Vendor dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (phase === "checking") {
    return (
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-light">
            <span className="size-6 animate-spin rounded-full border-2 border-rose/25 border-t-rose" />
          </span>
          <h1 className="mt-5 font-display text-3xl">Confirming your payment</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {isDemo
              ? "The demo payment is being confirmed with our server. This usually takes a few seconds, so please keep this page open."
              : "Stripe is confirming your payment with our server. This usually takes a few seconds, so please keep this page open."}
          </p>
          <p className="mt-4 text-xs text-ink-soft">
            Checking attempt {attempts} of {MAX_ATTEMPTS}
          </p>
          {error && (
            <p className="mt-3 rounded-xl bg-cream px-4 py-3 text-xs text-ink-soft">{error}</p>
          )}
        </div>
      </main>
    );
  }

  if (phase === "success") {
    return (
      <main className="container-page py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-sage/30 bg-white shadow-sm"
        >
          <div className="bg-sage-light px-8 py-10 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-white text-sage shadow-sm">
              <CheckCircle2 className="size-8" />
            </span>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-sage">
              {isDemo ? "Demo payment approved" : "Payment confirmed by Stripe"}
            </p>
            <h1 className="mt-2 font-display text-4xl">Welcome to Premium</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Your premium badge and unlimited listings are ready to shine.
            </p>
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            <div className="rounded-2xl bg-[#fbf4e4] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="gold">
                  <Crown className="size-3" /> Premium plan
                </Badge>
                <span className="font-display text-2xl">
                  {formatPrice(details?.amount ?? 29)}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-[#7d5f1f]">
                <li className="flex items-start gap-2">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0" /> Unlimited active services
                </li>
                <li className="flex items-start gap-2">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0" /> Premium badge on your listings
                </li>
                <li className="flex items-start gap-2">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0" /> Priority placement for couples
                </li>
              </ul>
            </div>

            <p className="text-sm leading-relaxed text-ink-soft">
              Premium lasts 30 days from this confirmed payment. If another page still shows the
              Free plan, refresh it once to pick up the update.
            </p>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/dashboard/vendor"
                className={buttonClasses({ className: "flex-1" })}
              >
                Go to vendor dashboard <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/dashboard/vendor/subscription"
                className={buttonClasses({ variant: "outline", className: "flex-1" })}
              >
                View subscription
              </Link>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-soft">
              <ShieldCheck className="size-3.5 text-sage" />
              {isDemo ? "Simulated payment — no real charge" : "Verified securely through Stripe"}
            </p>
          </div>
        </motion.div>
      </main>
    );
  }

  if (phase === "failed") {
    return (
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-light text-rose-dark">
            <XCircle className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl">Payment was not completed</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            This checkout did not complete, so your plan has not changed and you have not been
            charged for Premium.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/dashboard/vendor/subscription" className={buttonClasses()}>
              Try again
            </Link>
            <Link href="/dashboard/vendor" className={buttonClasses({ variant: "outline" })}>
              Back to dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (phase === "error") {
    return (
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream-dark text-ink-soft">
            <AlertCircle className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl">We could not check this payment</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{error}</p>
          <p className="mt-2 text-xs text-ink-soft">
            If you were charged, sign in with the vendor account that started the checkout and try
            again. Nothing is activated until the server confirms the payment.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button onClick={retry}>Try again</Button>
            <Link href="/dashboard/vendor/subscription" className={buttonClasses({ variant: "outline" })}>
              View subscription
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // phase === "waiting": the provider returned the vendor here, but the server
  // has not confirmed the payment yet. Never claim Premium from the redirect alone.
  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#fbf4e4] text-[#8a6a24]">
          <Clock3 className="size-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl">Payment received — awaiting confirmation</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          The payment provider has your payment, but our server has not finished confirming it yet.
          Premium is not marked active on this page until that confirmation arrives.
        </p>
        <p className="mt-3 rounded-xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
          This can take up to a minute. You will not be charged twice by refreshing this page.
          {error ? ` Last check: ${error}` : ""}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={retry}>
            <RefreshCw className="size-4" /> Check again
          </Button>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Refresh page
          </Button>
        </div>
        <Link
          href="/dashboard/vendor/subscription"
          className="mt-4 inline-flex text-sm font-medium text-rose-dark hover:underline"
        >
          Open my subscription
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-20">
          <PageLoader label="Checking your payment…" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
