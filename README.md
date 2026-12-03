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

The project defaults to a **built-in demo checkout**:

```env
NEXT_PUBLIC_PAYMENT_MODE=demo
```

In demo mode the route returns `/payment/demo`, a realistic checkout page with a pre-filled test
card. Paying calls `POST /api/subscriptions/demo/complete`, which marks the transaction
successful and grants 30 days of Premium. No real card is charged and no Stripe account is
needed. The success page still polls the backend before showing Premium.

To use real Stripe test mode, set `NEXT_PUBLIC_PAYMENT_MODE=stripe` and add:

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

`STRIPE_SECRET_KEY` is server-only and must never be prefixed with `NEXT_PUBLIC_`. The same Stripe
account's secret key and webhook secret must also be set in `backend/.env` so the backend can
verify webhook events.

## Deployment

- Framework preset: Next.js
- Root directory: `frontend`
- Set `NEXT_PUBLIC_API_URL` to the deployed API origin.
- Set `NEXT_PUBLIC_PAYMENT_MODE=demo` to match the backend.
- Stripe keys are only needed when switching to `stripe` mode.
- Redeploy after changing environment variables.

Repository: https://github.com/ibtesammahid/WedPlan-Frontend
