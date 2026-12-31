# Neptune Store

Neptune Store is a multi-vendor ecommerce marketplace built with TypeScript, Next.js App Router, React and Cloudflare D1.

## Current implementation

- Responsive marketplace storefront and product detail pages.
- Product catalogue and seller information read from Cloudflare D1.
- Guest cart stored in D1, associated with a random, HTTP-only browser cookie.
- Customer and seller authentication with server-side password hashing and sessions.
- Seller onboarding with administrator approval before product publishing.
- Admin overview, seller review, customer management, product moderation and order monitoring.
- Customer checkout with server-calculated prices and delivery address snapshots.
- Paystack NGN payment initialization and server-side transaction verification.
- Order confirmation and idempotent inventory deduction after verified payment.
- Seller-specific order fulfillment and customer order history.
- Daily D1 snapshots sent to a private backup schema in the Neptune Reads Supabase project.

## Payment configuration

The hosted Paystack checkout uses the server-only `PAYSTACK_SECRET_KEY` environment variable.

For local development, add a Paystack test secret key to your local `.env` file. For the live Cloudflare Worker, add it as a Worker secret named `PAYSTACK_SECRET_KEY` in the Worker settings. Never add a real key to GitHub, `.env.example`, client-side code or screenshots.

Checkout will return a configuration error until the secret is set. Use a Paystack test key first and complete a test transaction before switching to a live key.

## Technology

- TypeScript with strict mode
- Next.js App Router and React
- Tailwind CSS
- Cloudflare Workers and D1 as the application runtime and primary database
- Supabase Postgres as a separate backup destination only
- Paystack hosted checkout for NGN payments

There is no Supabase client dependency in the storefront. Supabase is not used for live product, cart, checkout or order requests.

## Run locally

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

The local development server uses local Wrangler bindings. To test against the Cloudflare Worker runtime, use:

```bash
npm run preview
```

Checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Cloudflare deployment

The repository includes `wrangler.jsonc` and the OpenNext adapter configuration.

```bash
npm run cf-typegen
npm run deploy
```

The Cloudflare account must be authenticated with Wrangler before deployment. Never commit API tokens or secrets.

## Database migrations

D1 schema and demo catalogue SQL live in `migrations/`. The primary database is `markethub-db`, bound to the application as `DB`.

Apply future migrations with Wrangler after reviewing them:

```bash
npx wrangler d1 migrations apply markethub-db --remote
```

The current live D1 database was provisioned and initialized directly through the Cloudflare API. Keep migration files aligned with any future schema changes.

## Supabase backup

- Private schema: `markethub_backup` in the Neptune Reads Supabase project.
- Edge Function: `markethub-d1-backup`.
- Backup Worker source: `workers/markethub-backup/index.ts`.
- Backup schedule: daily at 02:00 UTC.
- Backup SQL function: `public.markethub_write_backup`.
- Shared authentication token is stored in Cloudflare Worker Secrets and Supabase Vault. It is not stored in this repository.

Cloudflare D1 remains the source of truth. Supabase stores snapshots for recovery and does not serve the application.

## Security principles

- Validate all untrusted input on the server.
- Enforce ownership and permissions on the server, not only in the UI.
- Never trust prices or stock quantities sent by the browser.
- Keep payment verification and inventory changes on the server.
- Store money as integer kobo.
- Never expose service role keys, payment secrets or backup tokens to client code.
