# WedPlan Frontend

TypeScript/TSX Next.js client for WedPlan, a role-based wedding services marketplace.

## Stack

- Next.js 16 App Router + React 19
- TypeScript and `.tsx` pages/components
- Tailwind CSS 4
- Motion animations, Sonner toasts, Lucide icons
- Hand-built shadcn-style UI components
- Better Auth client with JWT bearer authentication

## Local setup

```bash
npm install
copy .env.example .env.local  # Windows
# cp .env.example .env.local  # macOS/Linux
npm run dev                   # http://localhost:3000
```

Set the API origin in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the backend from the sibling `backend/` folder before using authenticated pages.

## Scripts

```bash
npm run dev        # next dev
npm run build      # production build + type check
npm start          # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## Pages

- `/` wedding landing page
- `/services` browse, search, filter and sort approved services
- `/services/:id` private service details (sign-in required)
- `/sign-in`, `/sign-up`, `/auth/callback`
- `/dashboard/customer`, `/dashboard/vendor`, `/dashboard/admin`
- `/dashboard/profile` profile settings
- `/dashboard/vendor/subscription` Premium checkout
- `/payment/success`, `/payment/cancel`

## Authentication

The client uses Better Auth for email/password (and optional Google) sign-in. `src/lib/api.ts`
exchanges the session for a JWT and sends `Authorization: Bearer <token>` to the Express API.
Route guards are convenience only; the server verifies the JWT, role, and blocked status on
every protected request.

## Payment integration

`/dashboard/vendor/subscription` calls the Next.js route handler at
`src/app/api/checkout_session/route.ts`. That route verifies the vendor's JWT with the Express
API and starts the payment flow.

The default flow is real Stripe Checkout in test mode:

```env
NEXT_PUBLIC_PAYMENT_MODE=stripe
STRIPE_SECRET_KEY=sk_test_...
```

The route records a pending transaction and creates a Stripe Checkout session, then redirects the
browser to Stripe. After payment, the success page polls the Express API, which confirms the paid
session with Stripe before granting Premium. A webhook is optional.

`STRIPE_SECRET_KEY` is server-only and must never be prefixed with `NEXT_PUBLIC_`. The same Stripe
account's secret key must also be set in `backend/.env`, because the backend retrieves the session
to confirm payment.

For the built-in demo instead, set `NEXT_PUBLIC_PAYMENT_MODE=demo` and `PAYMENT_MODE=demo` in
`backend/.env`.

## Deployment

- Framework preset: Next.js
- Root directory: `frontend`
- Set `NEXT_PUBLIC_API_URL` to the deployed API origin.
- Set `NEXT_PUBLIC_PAYMENT_MODE=stripe` (default) and `STRIPE_SECRET_KEY` to match the backend.
- Redeploy after changing environment variables.

Repository: https://github.com/ibtesammahid/WedPlan-Frontend
