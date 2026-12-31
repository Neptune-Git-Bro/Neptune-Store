# MarketHub contributor instructions

## Project rules
- Build all application code in TypeScript. Use `.ts` and `.tsx`; do not add JavaScript application files.
- Use the Next.js App Router under `src/app`.
- Keep components accessible, responsive, and mobile-first.
- Prefer server components. Add `"use client"` only when browser interaction or client state is required.
- Validate request data on the server and enforce authorization in server-side code.
- Never commit secrets. Only variables prefixed with `NEXT_PUBLIC_` may be exposed to browser code.
- Store monetary values as integer kobo in persistence and convert only for display.
- Use database transactions for operations that update orders, payments, or stock.
- Do not invent completed functionality: mark integrations as planned until implemented and tested.

## Before considering a change complete
Run `npm run typecheck`, `npm run lint`, and `npm run build` when a Node environment is available. Add tests for business logic and security-sensitive behavior.
