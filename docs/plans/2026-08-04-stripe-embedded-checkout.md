# Stripe embedded checkout implementation plan

> **For the implementer:** Execute this plan in the current workspace. Keep all secrets outside version control and never expose the Stripe secret key to the browser.

**Goal:** Replace the mock checkout with a live Stripe Embedded Checkout integration that accepts USD card payments, collects customer and US shipping data in Stripe, applies automatic tax, uses the storefront shipping rules, and sends paid-order notifications to support.

**Architecture:** The browser submits product IDs and quantities only to a Next.js route. The route resolves each item from the authoritative local product catalog, creates a Stripe `embedded_page` Checkout Session, and returns its client secret. Stripe Checkout collects email, U.S. address, taxes, shipping choice, and card data. A signed Stripe webhook sends a notification through Brevo after payment succeeds.

**Integration mode:** “A” is implemented as server-side Checkout Session `line_items` generated directly from this catalog and cart. It does not mirror the entire catalog to Stripe Products first.

## Steps

1. Add unit-tested server-side checkout helpers for USD amount conversion, cart validation, and the site shipping-rate rules.
2. Add Stripe SDK dependencies and protected Next.js API routes to create sessions, retrieve return-page status, and verify Stripe webhooks.
3. Replace `/checkout` with a client-side embedded Checkout mount while preserving a live order summary and a clear empty-cart state.
4. Add a return page that verifies the Checkout Session server-side before clearing the cart and showing confirmation.
5. Configure production-only secrets on the EC2 host, create the Stripe webhook endpoint, deploy, build, and run non-payment end-to-end checks.

## Verification

- `npm run test:checkout`
- `npm run lint`
- `npm run build`
- Production health and checkout-session creation check with no payment submitted.
- Confirm the Stripe webhook endpoint is registered for successful checkout events.

## Manual Stripe prerequisite

Automatic Tax is enabled in every session. Stripe can only calculate/remit taxes once the merchant completes its appropriate U.S. tax registrations/nexus settings in the Stripe Dashboard; do not invent those registrations.
