"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CreditCard,
  Crown,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import PageLoader from "@/components/ui/page-loader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { CheckoutStatus } from "@/types";

const PREMIUM_PRICE = 29;

const premiumFeatures = [
  "Unlimited active service listings",
  "Premium badge on your profile and listings",
  "Priority placement for couples browsing",
  "Everything included in the Free plan",
];

interface CheckoutStatusResponse {
  data: CheckoutStatus;
}

function formatCardNumber(value: string): string {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function DemoCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");

  const [cardName, setCardName] = useState("Alex Morgan");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/30");
  const [cvc, setCvc] = useState("123");
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [processing, setProcessing] = useState(false);

  // Validate the session on the server before showing the fake card form.
  useEffect(() => {
    if (!sessionId) return;

    const checkoutSessionId = sessionId;
    let cancelled = false;

    async function load(): Promise<void> {
      try {
        const result = await api<CheckoutStatusResponse>(
          `/subscriptions/checkout/${encodeURIComponent(checkoutSessionId)}`,
        );
        if (cancelled) return;

        if (result.data.status === "success") {
          router.replace(`/payment/success?session_id=${encodeURIComponent(checkoutSessionId)}`);
          return;
        }

        if (result.data.status === "failed") {
          setLoadError(
            "This demo checkout has already ended. Start a new one from the subscription page.",
          );
        }
      } catch (err) {
        if (cancelled) return;
        const message = (err as { message?: string }).message;
        setLoadError(message || "We could not load this demo checkout.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [sessionId, router]);

  async function pay(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!sessionId || processing) return;

    const digits = cardNumber.replace(/\D/g, "");
    if (!cardName.trim()) {
      setFormError("Enter the name on the card.");
      return;
    }
    if (digits.length < 15 || digits.length > 16) {
      setFormError("Enter a 16-digit card number.");
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      setFormError("Enter an expiry date in MM/YY format.");
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      setFormError("Enter a 3 or 4 digit CVC.");
      return;
    }

    setFormError("");
    setProcessing(true);

    try {
      // Deliberate pause so the demo feels like a real payment request.
      await new Promise((resolve) => setTimeout(resolve, 1200));

      await api("/subscriptions/demo/complete", {
        method: "POST",
        body: { sessionId },
      });

      toast.success("Demo payment approved");
      router.push(`/payment/success?session_id=${encodeURIComponent(sessionId)}`);
    } catch (err) {
      const message = (err as { message?: string }).message || "The demo payment failed.";
      setFormError(message);
      toast.error(message);
      setProcessing(false);
    }
  }

  async function cancelCheckout(): Promise<void> {
    if (!sessionId) return;

    try {
      await api("/subscriptions/demo/cancel", {
        method: "POST",
        body: { sessionId },
      });
    } catch {
      // The cancel page is still useful even if this request fails.
    }

    router.push(`/payment/cancel?session_id=${encodeURIComponent(sessionId)}`);
  }

  if (!sessionId) {
    return (
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <Card className="w-full max-w-xl p-8 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream-dark text-ink-soft">
            <CreditCard className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl">No checkout session found</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            This link does not include a demo checkout session. Open your subscription page and
            start a new upgrade.
          </p>
          <Link
            href="/dashboard/vendor/subscription"
            className={buttonClasses({ className: "mt-6" })}
          >
            View subscription
          </Link>
        </Card>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="container-page py-20">
        <PageLoader label="Loading demo checkout…" />
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <Card className="w-full max-w-xl p-8 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-light text-rose-dark">
            <CreditCard className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl">We could not open this checkout</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{loadError}</p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/dashboard/vendor/subscription" className={buttonClasses()}>
              Start a new checkout
            </Link>
            <Link
              href="/dashboard/vendor"
              className={buttonClasses({ variant: "outline" })}
            >
              Vendor dashboard
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="amber">
              <Sparkles className="size-3" /> Demo payment
            </Badge>
            <h1 className="mt-3 font-display text-4xl">Complete your upgrade</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
              This checkout is a realistic demonstration. It uses a test card and never contacts a
              real payment provider.
            </p>
          </div>
          <Link
            href="/dashboard/vendor/subscription"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-4" /> Back to subscription
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="h-fit overflow-hidden border-gold/40">
            <div className="bg-ink p-6 text-cream">
              <Badge tone="gold">
                <Crown className="size-3" /> Premium plan
              </Badge>
              <p className="mt-4">
                <span className="font-display text-4xl">{formatPrice(PREMIUM_PRICE)}</span>
                <span className="ml-1 text-xs text-cream/70">/ 30 days</span>
              </p>
              <p className="mt-1 text-sm text-cream/70">One-time demo payment. No auto-renewal.</p>
            </div>

            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {premiumFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-ink-soft">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sage-light text-sage">
                      <BadgeCheck className="size-3" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="rounded-xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
                <p className="font-medium text-ink">Order summary</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span>WedPlan Premium · 30 days</span>
                  <span className="font-medium text-ink">{formatPrice(PREMIUM_PRICE)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2">
                  <span>Total due today</span>
                  <span className="font-display text-lg text-ink">{formatPrice(PREMIUM_PRICE)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">Payment details</h2>
                  <p className="mt-1 text-xs text-ink-soft">
                    Use the pre-filled test card or type any valid-looking card number.
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream-dark text-ink-soft">
                  <Lock className="size-4" />
                </span>
              </div>

              <form className="mt-5 space-y-4" onSubmit={pay}>
                <Field label="Name on card" htmlFor="demo-card-name" required>
                  <Input
                    id="demo-card-name"
                    value={cardName}
                    onChange={(event) => setCardName(event.target.value)}
                    autoComplete="cc-name"
                    placeholder="Alex Morgan"
                  />
                </Field>

                <Field label="Card number" htmlFor="demo-card-number" required>
                  <div className="relative">
                    <Input
                      id="demo-card-number"
                      value={cardNumber}
                      onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="4242 4242 4242 4242"
                      className="pl-10"
                    />
                    <CreditCard className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
                  </div>
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Expiry" htmlFor="demo-card-expiry" required>
                    <Input
                      id="demo-card-expiry"
                      value={expiry}
                      onChange={(event) => setExpiry(formatExpiry(event.target.value))}
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                    />
                  </Field>
                  <Field label="CVC" htmlFor="demo-card-cvc" required>
                    <Input
                      id="demo-card-cvc"
                      value={cvc}
                      onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))}
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                    />
                  </Field>
                </div>

                {formError && (
                  <p className="rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-xs leading-relaxed text-rose-dark">
                    {formError}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="rose"
                  className="w-full"
                  loading={processing}
                  disabled={processing}
                >
                  <ShieldCheck className="size-4" />
                  {processing ? "Processing demo payment…" : `Pay ${formatPrice(PREMIUM_PRICE)}`}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  disabled={processing}
                  onClick={cancelCheckout}
                >
                  Cancel and return
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-soft">
                  <Lock className="size-3.5 text-sage" />
                  Demo mode — no real card is charged.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-700">
          <Sparkles className="mt-0.5 size-4 shrink-0" />
          <p>
            <strong className="font-medium">This is a simulated payment page.</strong> Paying with
            the test card marks the transaction successful and activates Premium for 30 days, so you
            can demonstrate the whole upgrade flow without a Stripe account.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function DemoCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-20">
          <PageLoader label="Loading demo checkout…" />
        </div>
      }
    >
      <DemoCheckoutContent />
    </Suspense>
  );
}
