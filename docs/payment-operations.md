# Payment operations

The storefront uses its own checkout form and Accept.js tokenization. The merchant gateway is the Authorize.net account bound to the merchant's ZEN processing channel. No separate ZEN transaction call is made, to avoid charging the same order twice. No payment-provider name is shown in checkout copy; browser network inspection still identifies the gateway.

## Order and payment flow

1. POST `/api/payments/orders` validates the cart, email, billing and U.S. shipping address. Prices come from the server catalog. Tax is $0.00 by merchant instruction on 2026-09-09. Existing shipping rates remain $7.95/$19.95/$34.95 with free standard shipping from $99.
2. The browser tokenizes card data directly using Accept.js. Card fields have no form names, are not stored in React state or browser storage, and are cleared after tokenization.
3. POST `/api/payments/orders/:id/pay` accepts only opaqueData. An atomic SQLite conditional update claims the payment once. A transport failure leaves the order pending; it never automatically submits another charge.
4. Successful gateway responses are reconciled against transaction details (reference and amount) before confirming capture. Response codes 2/3/4 map to decline/error/review.
5. Signed `/api/payments/webhook` events reconcile payment details and update order status. Duplicate notification IDs are ignored after processing. A known inactive diagnostic subscription can verify connectivity without pretending its synthetic payload is a real transaction.
6. A systemd timer verifies pending payments and retries notification delivery. Provider delivery retries remain enabled for failed webhook processing.

## Storage and secrets

- Environment: `/etc/ironvault/payments.env`, root only. Contains server transaction and signature credentials; `/api/payments/config` exposes only the intentionally public login ID and Public Client Key used by Accept.js.
- SQLite and minimal event log: `/var/lib/ironvault-payments`, service-owned mode 0700; files are mode 0600, systemd UMask 0077. The database contains order fulfillment information, never PAN/CVV or payment nonce. Event logs omit addresses and customer information.
- Customer status access uses a random per-order capability stored in the tab's sessionStorage and transmitted in an HTTP header. Only its SHA256 digest is stored server-side.
- Webhook signature: HMAC-SHA512 over exact raw bytes with constant-time comparison. A real Authorize.net ping matched UTF-8 text encoding of the Signature Key, not hex-decoded bytes. The production environment explicitly selects `AUTHORIZENET_WEBHOOK_KEY_ENCODING=utf8`; the implementation also supports hex for account-specific compatibility testing, but never accepts both indiscriminately.
- Do not log request bodies, access headers, card fields, payment nonces or environment dumps.

## Verification and operation

Run `node --conditions=react-server --import tsx --test src/lib/payments/*.test.ts`, `npm run test:checkout`, `npx tsc --noEmit`, and `npm run build`.

Services: `ironvault`, `nginx`, `ironvault-payment-reconcile.timer`.

Register/update the webhook with `python3 scripts/register-payment-webhook.py` as root on the origin. It touches only the exact storefront webhook URL, validates a temporary inactive diagnostic subscription, removes it, and activates the six required production event subscriptions.

Capture, settlement, and payout are different states. Neither a rendered card form nor successful API authentication proves a charge or bank payout. No real card charge is submitted by deployment verification.

The payment-page CSP restricts script sources and uses a per-request nonce for framework inline scripts. Checkout entry links perform a full document navigation so this HTTP policy applies even when arriving from the cart. Changes to allowed third-party scripts, payment logic, CSP or dependencies require review, build/tests, and a browser checkout check. Accept.js must be loaded directly from the official production host; do not self-host it or pin a hash that breaks provider updates. Stripe code and dependencies are removed from the live release; offline release backups are rollback artifacts, not public routes.

## Outstanding merchant-side checks

The API authenticated in live mode and returned a configured processor, USD, and supported cards. Confirm e-commerce/card-not-present activation, AFDS rules and settlement bank details in the merchant portal. Credentials shared in chat should be rotated in the merchant portal and synchronized with the root-only environment; signature-key rotation requires merchant verification access and cannot be represented as done by editing code.

Existing SSH access is retained under the merchant's prior explicit instruction.

## Deployment evidence (2026-09-09)

- Production merchant authentication and merchant-details APIs returned success, live mode, configured processing, USD and supported cards. No charge was submitted.
- A provider-generated signed ping returned HTTP 200 after explicitly selecting the empirically verified UTF-8 signature-key encoding. Production webhook `aff872dc-967e-4445-99a9-e5a0fb72e769` is active for the six documented events. Invalid signatures returned 401.
- Local tests: four checkout/catalog tests plus six payment model/storage/flow tests passed, including concurrent payment calls, signature tampering, wrong totals/references and duplicate event delivery. TypeScript and server production build passed.
- Browser: anonymous add-to-cart, order review, own card form, reload recovery, $0 tax and $32.90 example total verified. Mobile viewport 390x844: no payment iframe, no horizontal overflow. No card details or live charge were submitted. Two known unpaid verification orders were removed afterward.
- Latest release backup: `/var/www/ironvault-before-payments-20260909-175729`; config backup: `/root/payment-deploy-backups/20260909-175729`. Original pre-migration release backup: `/var/www/ironvault-before-payments-20260909-174153`. Backups are private rollback artifacts and are not served as web roots. Old payment environment has been removed and the old provider webhook disabled; restoring a pre-migration payment integration would require separate credential configuration.
- Health endpoint returned 200/ok; old `/api/stripe/webhook` returned 404; persistent database mode 0600, parent directory 0700. Reconciliation timer active and its last execution succeeded.
- No claim is made that a live card token, authorized transaction, captured payment, settled transaction or bank payout has been verified. Those require a genuine authorized transaction and subsequent reconciliation.

## Follow-up verification and fixes (2026-09-09)

- Rechecked production merchant authentication, live mode, USD/card support and public key consistency. Exactly one matching webhook is active with all six required events.
- Rechecked all 91 product URLs: 91 accessible, zero failures. Catalog: 91 saleable products, 147 available options, no missing local product-image files. This verifies configured website inventory, not physical warehouse quantities.
- Fixed stale-cart recovery: the order summary now uses the server's immutable line items. Changing quantities/variants requires a new review before payment; the server rejects a mismatched cart identity before any gateway charge. Pending transactions still cannot be reset or retried.
- Added a guard against continuing tokenization into a new charge after leaving the checkout component.
- Browser verified anonymous product/2XL selection, cart, $32.90 order review, changing quantity to two, blocking the stale order, re-review, and enabled `Pay $57.85 USD` with tax zero. Browser console: zero errors/warnings. No card data or charge was submitted.
- Twelve checkout/payment tests passed; changed-file lint and TypeScript passed. Server build succeeded; origin, Nginx and reconciliation task healthy. Available disk 26 GB; available memory about 1.4 GB at inspection. Health HTTP 200, invalid webhook 401, retired webhook 404.
- Backup for these fixes: `/var/www/ironvault-before-payments-20260909-184442`; service/config backup `/root/payment-deploy-backups/20260909-184442`.

## Webhook history and customer feedback review (2026-09-10)

Read-only account history query covered 2026-08-11 through the current audit time with complete pagination: zero provider notifications were returned. The matching production subscription is active for six payment/fraud events. The local database held one `created` order with no transaction ID or response code; no completed customer payment was available to verify. One unprocessed auth-capture inbox record (transaction 245, 2026-09-09 09:49:07 UTC) matches the earlier diagnostic ping that returned 503. It is retained as historical evidence; it is not a proven customer payment or a successful transaction. Nginx history before this change had six rejected requests (401), one diagnostic failure (503), and two diagnostic successes (200).

Corrections made:

- Every order mutation increments a revision and uses compare-and-swap protection; a stale writer cannot replace a newer financial result. State transitions resist stale capture/review/settlement regressions.
- Transaction ID, order reference and amount must agree before success is confirmed. Provider settlement/general errors leave the last confirmed result unchanged and return explicit verification uncertainty rather than advancing the last-verification timestamp.
- Valid payment webhooks commit a minimal durable inbox record before returning 200. This means **accepted for processing**, not payment success. The persistent reconciliation worker performs the provider queries, retries failed/unmatched events with backoff, and records processed events only after verification. The diagnostic ping is separately acknowledged and is never treated as a customer payment.
- The frontend uses sequential timed polling, order ID/revision checks and a persisted submission guard. Restoring an unresolved order blocks new-order preparation. Old responses cannot restore an unpaid form over a newer payment result.
- Click Pay immediately opens a verification-progress dialog. Tokenization failures state that no payment was submitted. Submitted but unresolved requests show a checking notice, not a decline. Verified success, decline, review, refund and void use distinct messages. Dialogs open only on a customer action, not unsolicited polling.
- Status refresh outages are visible along with the last provider verification time; recovery removes stale transport warnings. Purchased cart consumption is persisted once per order and only clears an exact matching cart, preserving new purchases.

Verification: 23 payment regression tests and four catalog/checkout tests passed; TypeScript, changed-file lint and production build passed. Browser fixtures verified restoration blocking, delayed/old snapshots, outage recovery, refund display, cart preservation, retry restrictions, immediate progress dialog and pre-submission validation feedback. Browser fixtures intercepted all gateway calls and generated no transactions.

At the start of this review, no real successful or declined transaction was available. A real successful transaction arrived during the review; the newer evidence below supersedes that initial limitation. No technical review can make a network timeout an immediate certain success/failure. Unmatched legacy diagnostics remain unprocessed until explicitly dispositioned; no records were deleted or labeled as real payment success.

### Production evidence after deployment — 2026-09-10 14:15 UTC

- New release backup: `/var/www/ironvault-before-payments-20260910-221117`. Configuration and consistent SQLite backup: `/root/payment-deploy-backups/20260910-221117/` (`orders.sqlite` verified using `PRAGMA quick_check`). The initial Python backup method was unavailable on the old system runtime; deployment stopped before switching, then resumed using the installed SQLite CLI's online backup operation.
- Gateway transaction `121818984659`, order `VN25e50818a75eaf4e`, amount USD 49.85: independent transaction-details request returned responseCode 1, responseReasonCode 1, status `capturedPendingSettlement`. Order reference matched. This proves authorization/capture pending settlement, not completed settlement or bank payout.
- Production notification `2635b70c-8b52-4f5d-9daf-85b580943f52`: `net.authorize.payment.authcapture.created`, provider `Delivered`, local `processed=1`, Nginx HTTP 200. The provider account history now contains one matching notification. It arrived during this review; it was not initiated by the agent.
- A separate provider-generated signed diagnostic ping succeeded after deployment; invalid signature test returned 401. The production subscription was not changed.
- Health/checkout HTTP 200; reconciliation task success. Public browser guest product selection → cart → checkout verified with no console errors. Payment state/feedback browser fixtures and 27 total automated cases passed. The agent did not submit a real payment or capture any real card data.
- Email notification remains queued (`sent=0`). Read-only Brevo account check returned HTTP 401 / `unauthorized`. A working email credential/authorization must be restored to deliver notifications. Financial confirmation and the customer status UI do not depend on the email request succeeding.
