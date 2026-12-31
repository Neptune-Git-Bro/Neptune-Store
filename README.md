# MarketHub

A multi-vendor ecommerce marketplace built with TypeScript, Next.js App Router, Tailwind CSS, Prisma, and PostgreSQL.

## Current status

The initial storefront and application scaffold are in place. Authentication, database integration, vendor workflows, checkout, and administration are planned next.

## Tech stack

- **Language:** TypeScript (strict mode)
- **Framework:** Next.js App Router
- **UI:** React and Tailwind CSS
- **Database:** PostgreSQL
- **ORM:** Prisma (planned)
- **Validation:** Zod (planned)
- **Testing:** Vitest and Playwright (planned)

## Run locally or in GitHub Codespaces

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open the forwarded port 3000 preview. For checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Environment variables

Copy `.env.example` to `.env` when configuring services. Never commit real credentials or API keys.

## Planned modules

1. Customer storefront, search, categories, and product details
2. Authentication and role-based access (customer, vendor, admin)
3. Vendor onboarding, product catalogue, inventory, and order management
4. Cart, checkout, payments, refunds, and order tracking
5. Admin operations, moderation, and marketplace analytics
6. Security hardening, automated tests, and deployment

## Architecture principles

- Keep TypeScript strict; do not introduce JavaScript application files.
- Validate all untrusted input on the server.
- Enforce authorization on the server, never only in the UI.
- Store money as integer minor units (kobo) in the database.
- Keep secrets in environment variables; never expose them to client components.
- Use database transactions for checkout and inventory changes.
