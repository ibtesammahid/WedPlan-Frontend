"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Crown,
  Lock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import { useApi } from "@/hooks/use-api";
import { ApiError, getAuthToken } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/utils";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import EmptyState from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types";

interface CheckoutResponse {
  message?: string;
  data?: {
    url?: string;
    sessionId?: string;
    mode?: "demo" | "stripe";
  };
}

const PREMIUM_PRICE = 29;
const DEMO_MODE = (process.env.NEXT_PUBLIC_PAYMENT_MODE ?? "stripe").toLowerCase() === "demo";

const freeFeatures = [
  "Up to 3 active service listings",
  "Receive unlimited booking requests",
  "Admin review and approval",
  "Standard placement in search results",
];

const premiumFeatures = [
  "Unlimited active service listings",
  "Premium badge on your profile and listings",
  "Priority placement for couples browsing",
  "Everything included in the Free plan",
];

const comparisonRows: ReadonlyArray<readonly [string, string, string]> = [
  ["Active services", "Up to 3", "Unlimited"],
  ["Premium badge", "—", "Included"],
  ["Priority placement", "—", "Included"],
  ["Booking requests", "Unlimited", "Unlimited"],
  ["Admin review", "Included", "Included"],
];

export default function VendorSubscriptionPage() {
  const { data, loading, error, reload } = useApi<User>("/users/me");
  const profile = data;
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const plan = profile?.subscriptionPlan ?? "free";
  const isPremium = plan === "premium";

  // POST /api/checkout_session starts the payment flow from the frontend
  // server. Demo mode returns /payment/demo; Stripe mode returns the hosted
  // Stripe Checkout URL. Premium is always activated by the server.
  async function startCheckout(): Promise<void> {
    setCheckingOut(true);
    setCheckoutError("");

    try {
      const token = await getAuthToken();
      if (!token) {
        throw new ApiError("Please sign in again to start a checkout.", 401);
      }

      const response = await fetch("/api/checkout_session", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      const result = (await response.json().catch(() => null)) as CheckoutResponse | null;

      if (!response.ok) {
        throw new ApiError(
          result?.message || "Could not start checkout.",
          response.status,
          result,
        );
      }

      const url = result?.data?.url;

      if (!url) {
        throw new Error("The checkout did not return a link. Please try again.");
      }

      // Demo mode opens the internal demo checkout. Stripe mode opens the
      // hosted Stripe Checkout page.
      window.location.href = url;
    } catch (err) {
      const apiError = err as { message?: string; status?: number };
      const message = apiError.message || "Could not start checkout.";
      const hint =
        apiError.status === 503
          ? `${message} Payments are not configured on this environment yet — ask the site admin to check the payment settings.`
          : message;

      setCheckoutError(hint);
      toast.error(message);
      setCheckingOut(false);

      if (apiError.status === 400) {
        // The server says this vendor is already premium; refresh the card.
        await reload();
      }
    }
  }

  if (loading) {
    return (
      <div>
        <DashboardHeader
          title="Subscription"
          description="Manage your WedPlan plan and unlock unlimited listings."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
        <Skeleton className="mt-6 h-64" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div>
        <DashboardHeader title="Subscription" />
        <EmptyState
          icon={ShieldAlert}
          title="We could not load your subscription"
          description={error || "Please try again in a moment."}
          action={<Button onClick={reload}>Try again</Button>}
        />
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title="Subscription"
        description="A simple, one-time upgrade for vendors who want to grow without listing limits."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="bg-ink p-6 text-cream">
            <Badge tone={isPremium ? "gold" : "neutral"}>
              {isPremium ? <Crown className="size-3" /> : <Sparkles className="size-3" />}
              {isPremium ? "Premium plan" : "Free plan"}
            </Badge>
            <h2 className="mt-3 font-display text-3xl">
              {isPremium ? "Premium is active" : "Your current plan"}
            </h2>
            <p className="mt-1 max-w-md text-sm text-cream/70">
              {isPremium
                ? "Unlimited services, the premium badge and priority placement are all yours."
                : "A lovely place to start. You can publish up to 3 active services and receive every booking request."}
            </p>
          </div>

          <CardContent className="space-y-4">
            {isPremium ? (
              <div className="rounded-xl bg-[#fbf4e4] p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#8a6a24]">
                  Premium expires
                </p>
                <p className="mt-1 font-display text-2xl">
                  {formatDate(profile.subscriptionExpiresAt ?? "")}
                </p>
                <p className="mt-1 text-xs text-[#7d5f1f]">
                  Premium lasts 30 days from each confirmed payment. There is no automatic renewal.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-ink-soft">
                    <Check className="mt-0.5 size-4 shrink-0 text-sage" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            {isPremium ? (
              <>
                <ul className="space-y-2">
                  {premiumFeatures.slice(0, 3).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-ink-soft">
                      <BadgeCheck className="mt-0.5 size-4 shrink-0 text-rose" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/dashboard/vendor/services/new"
                  className={buttonClasses({ variant: "rose", className: "w-full" })}
                >
                  Add a new service <ArrowRight className="size-4" />
                </Link>
              </>
            ) : (
              <p className="rounded-xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
                Need more than 3 active services, or want the premium badge next to your name?
                Upgrade below whenever you are ready.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-gold/40 bg-gradient-to-br from-[#fbf4e4] via-white to-rose-light/40">
          <CardContent className="flex h-full flex-col">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <Badge tone="gold">
                <Sparkles className="size-3" /> Premium
              </Badge>
              <p>
                <span className="font-display text-4xl">{formatPrice(PREMIUM_PRICE)}</span>
                <span className="ml-1 text-xs text-ink-soft">one-time / 30 days</span>
              </p>
            </div>

            <h2 className="mt-4 font-display text-3xl">Grow without limits</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Everything you need to stand out to couples and list every package you offer.
            </p>

            <ul className="mt-5 space-y-2.5">
              {premiumFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sage-light text-sage">
                    <Check className="size-3" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-6">
              {isPremium ? (
                <div className="rounded-xl border border-sage/25 bg-sage-light px-4 py-3 text-sm text-sage">
                  <p className="flex items-center gap-1.5 font-medium">
                    <BadgeCheck className="size-4" /> You are already on Premium
                  </p>
                  <p className="mt-1 text-xs">
                    Enjoy unlimited listings until {formatDate(profile.subscriptionExpiresAt ?? "")}.
                  </p>
                </div>
              ) : (
                <>
                  <Button
                    variant="rose"
                    className="w-full"
                    loading={checkingOut}
                    disabled={checkingOut}
                    onClick={startCheckout}
                  >
                    <Crown className="size-4" />
                    {DEMO_MODE ? "Try demo checkout" : "Upgrade to Premium"}
                  </Button>
                  {checkoutError && (
                    <p className="mt-3 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-xs leading-relaxed text-rose-dark">
                      {checkoutError}
                    </p>
                  )}
                  <p className="mt-3 text-center text-[11px] text-ink-soft">
                    {DEMO_MODE ? "Demo payment" : "One-time payment"} of{" "}
                    {formatPrice(PREMIUM_PRICE)}. No auto-renewal.
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-display text-2xl">Compare plans</h2>
          <p className="mt-1 text-sm text-ink-soft">See exactly what changes when you upgrade.</p>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-ink-soft">
                <th className="py-3 pr-4 font-medium">Feature</th>
                <th className="py-3 pr-4 font-medium">Free</th>
                <th className="py-3 font-medium text-ink">Premium</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map(([feature, free, premium]) => (
                <tr key={feature} className="border-b border-line/70 last:border-0">
                  <td className="py-3 pr-4">{feature}</td>
                  <td className="py-3 pr-4 text-ink-soft">{free}</td>
                  <td className="py-3 font-medium text-ink">{premium}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="mt-6 flex gap-3 rounded-2xl border border-line bg-white px-5 py-4 text-sm text-ink-soft">
        <Lock className="mt-0.5 size-4 shrink-0 text-rose" />
        <p>
          {DEMO_MODE ? (
            <>
              <strong className="font-medium text-ink">Demo checkout.</strong> No real card is
              charged. This project simulates the payment confirmation so you can demonstrate the
              full Premium upgrade without a Stripe account.
            </>
          ) : (
            <>
              <strong className="font-medium text-ink">Secure checkout with Stripe.</strong>{" "}
              Payments run in Stripe test mode in this project. After you pay, Stripe returns you to
              the success page and our server verifies the payment directly with Stripe before
              Premium is unlocked.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
