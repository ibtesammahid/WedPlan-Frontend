import "server-only";

import Stripe from "stripe";

/**
 * Server-only Stripe client used by /api/checkout_session.
 *
 * The `server-only` import makes the build fail if a Client Component ever
 * imports this file, keeping STRIPE_SECRET_KEY on the server.
 */
const secretKey = process.env.STRIPE_SECRET_KEY;

export const stripe: Stripe | null = secretKey ? new Stripe(secretKey) : null;
