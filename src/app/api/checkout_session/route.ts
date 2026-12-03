import { NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { stripe } from "@/lib/stripe";
import type { User } from "@/types";

/**
 * POST /api/checkout_session
 *
 * Starts a Premium checkout for the signed-in vendor. The browser sends the
 * Better Auth JWT in the Authorization header; this route forwards it to the
 * Express API to confirm the vendor is real, unblocked and still on the free
 * plan.
 *
 * Two modes are supported:
 * - demo (default): returns an internal /payment/demo URL. No card is charged.
 * - stripe: returns a hosted Stripe Checkout URL. Premium is activated only by
 *   the signature-verified Stripe webhook, never by the success redirect.
 *
 * Switch modes with NEXT_PUBLIC_PAYMENT_MODE=demo|stripe.
 */

// Stripe's SDK needs the Node.js runtime, not the Edge runtime.
export const runtime = "nodejs";

const PREMIUM_PRICE_CENTS = 29 * 100;
const PREMIUM_DURATION_DAYS = 30;
const DEMO_MODE = (process.env.NEXT_PUBLIC_PAYMENT_MODE ?? "demo").toLowerCase() !== "stripe";

interface ProfileResponse {
  data?: User;
  message?: string;
}

interface TransactionResponse {
  data?: {
    transactionId?: string;
  };
  message?: string;
}

interface DemoStartResponse {
  data?: {
    sessionId?: string;
  };
  message?: string;
}

interface CheckoutSessionResponse {
  success: true;
  data: {
    url: string;
    sessionId: string;
    mode: "demo" | "stripe";
  };
}

interface ErrorResponse {
  success: false;
  message: string;
}

function errorResponse(message: string, status: number): NextResponse<ErrorResponse> {
  return NextResponse.json({ success: false, message }, { status });
}

async function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

export async function POST(request: Request): Promise<NextResponse> {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return errorResponse("Please sign in to start a checkout.", 401);
  }

  // Ask the Express API who this JWT belongs to. This keeps the role, blocked
  // status and current plan checks in one trusted place.
  let profileResponse: Response;
  try {
    profileResponse = await fetch(`${API_URL}/api/users/me`, {
      method: "GET",
      headers: { Authorization: authorization },
      cache: "no-store",
    });
  } catch {
    return errorResponse("Could not reach the WedPlan API. Please try again.", 502);
  }

  const profileBody = (await readJson(profileResponse)) as ProfileResponse | null;

  if (!profileResponse.ok) {
    return errorResponse(
      profileBody?.message || "Could not verify your vendor account.",
      profileResponse.status,
    );
  }

  const user = profileBody?.data;
  if (!user) {
    return errorResponse("Could not read your vendor profile.", 502);
  }

  if (user.role !== "vendor") {
    return errorResponse("Only vendors can upgrade to Premium.", 403);
  }

  if (user.subscriptionPlan === "premium") {
    return errorResponse("You already have an active Premium subscription.", 400);
  }

  const origin = new URL(request.url).origin;

  // ── Demo mode: no real payment provider, no card charged ──────────────────
  if (DEMO_MODE) {
    let demoResponse: Response;
    try {
      demoResponse = await fetch(`${API_URL}/api/subscriptions/demo/start`, {
        method: "POST",
        headers: { Authorization: authorization },
        cache: "no-store",
      });
    } catch {
      return errorResponse("Could not reach the WedPlan API to start the payment.", 502);
    }

    const demoBody = (await readJson(demoResponse)) as DemoStartResponse | null;

    if (!demoResponse.ok) {
      return errorResponse(
        demoBody?.message || "Could not prepare the demo payment.",
        demoResponse.status,
      );
    }

    const sessionId = demoBody?.data?.sessionId;
    if (!sessionId) {
      return errorResponse("Could not prepare the demo payment. Please try again.", 502);
    }

    const payload: CheckoutSessionResponse = {
      success: true,
      data: {
        url: `${origin}/payment/demo?session_id=${encodeURIComponent(sessionId)}`,
        sessionId,
        mode: "demo",
      },
    };

    return NextResponse.json(payload);
  }

  // ── Stripe mode: hosted Checkout session ──────────────────────────────────
  if (!stripe) {
    return errorResponse(
      "Stripe is not configured. Add STRIPE_SECRET_KEY to the frontend environment.",
      503,
    );
  }

  // Record the attempt in the Express API so the success page and the admin
  // transaction history can follow this frontend-created session. The API also
  // re-checks the vendor role and current plan using the same JWT.
  let pendingResponse: Response;
  try {
    pendingResponse = await fetch(`${API_URL}/api/subscriptions/pending`, {
      method: "POST",
      headers: { Authorization: authorization },
      cache: "no-store",
    });
  } catch {
    return errorResponse("Could not reach the WedPlan API to start the payment.", 502);
  }

  const pendingBody = (await readJson(pendingResponse)) as TransactionResponse | null;

  if (!pendingResponse.ok) {
    return errorResponse(
      pendingBody?.message || "Could not prepare the payment.",
      pendingResponse.status,
    );
  }

  const transactionId = pendingBody?.data?.transactionId;
  if (!transactionId) {
    return errorResponse("Could not prepare the payment. Please try again.", 502);
  }

  try {
    // TODO (Payment integration): This creates a hosted Stripe Checkout
    // session. Replace Stripe here only if you change the payment provider.
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: user.id,
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: PREMIUM_PRICE_CENTS,
            product_data: {
              name: "WedPlan Premium",
              description: `Unlimited services and priority placement for ${PREMIUM_DURATION_DAYS} days.`,
            },
          },
        },
      ],
      metadata: {
        vendorId: user.id,
        transactionId,
        plan: "premium",
        source: "frontend-checkout",
      },
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel?session_id={CHECKOUT_SESSION_ID}`,
    });

    if (!session.url) {
      return errorResponse("Stripe did not return a checkout URL. Please try again.", 502);
    }

    const payload: CheckoutSessionResponse = {
      success: true,
      data: { url: session.url, sessionId: session.id, mode: "stripe" },
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error);
    return errorResponse("Could not create the Stripe checkout session. Please try again.", 500);
  }
}
