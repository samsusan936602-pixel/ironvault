# IRONVAULT Production Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the existing real-product IRONVAULT storefront on the supplied EC2 host at `veltisnova.com`, with Cloudflare DNS, HTTPS, inbound email forwarding, and Brevo domain authentication configured.

**Architecture:** Build the Next.js 16 application from the existing generated `src/data/products.ts` catalog, run it on the EC2 host behind a local process manager, and expose it through Nginx. Cloudflare owns authoritative DNS and TLS edge proxying; Cloudflare Email Routing forwards inbound support mail to Gmail; Brevo provides authenticated outbound SMTP relay after the owner completes Gmail authorization.

**Tech Stack:** Next.js 16, Node.js 22, Nginx, systemd, Certbot, Cloudflare DNS/Email Routing API, Brevo domain authentication.

---

### Task 1: Verify the release artifact

**Files:**
- Read: `package.json`
- Read: `src/data/products.ts`
- Output: local production build in `.next/`

- [ ] Confirm that `src/data/products.ts` is the generated real Shopify catalog and identify its product count.
- [ ] Run `npm run build` from `E:\web\web16`.
- [ ] Record the build status and required production command.

### Task 2: Prepare and publish the server runtime

**Files:**
- Read: `E:\web\web16\package-lock.json`
- Create on host: `/var/www/ironvault/`
- Create on host: `/etc/systemd/system/ironvault.service`
- Create on host: `/etc/nginx/sites-available/ironvault`

- [ ] Test SSH connectivity to the supplied EC2 host with its supplied private key.
- [ ] Install Node.js 22, Nginx, Certbot, and required build tools if absent.
- [ ] Upload the complete project excluding local build/cache directories and install locked dependencies on the host.
- [ ] Build the app, run it using a dedicated `systemd` service bound to localhost, and reverse proxy both apex and `www` with Nginx.
- [ ] Verify local and public HTTP responses before DNS cutover.

### Task 3: Configure Cloudflare DNS, TLS, and inbound email

**Files:**
- Modify via Cloudflare API: DNS zone for `veltisnova.com`
- Modify via Cloudflare API: Email Routing settings/rules for `veltisnova.com`

- [ ] Identify the Cloudflare zone and inspect existing records before modifying them.
- [ ] Create or update proxied A records for apex and `www` to the EC2 public IPv4 address.
- [ ] Enable TLS settings compatible with the origin and verify Cloudflare proxy resolution.
- [ ] Enable Email Routing and create an inbound forwarding destination/rule to the supplied Gmail address, if API permissions permit.
- [ ] Preserve all unrelated zone records, including any existing mail verification records.

### Task 4: Authenticate sending with Brevo and document the Gmail handoff

**Files:**
- Modify via Brevo API/dashboard: sender domain `veltisnova.com`
- Modify via Cloudflare API: Brevo verification DNS records

- [ ] Create or inspect the Brevo sender domain and obtain its exact verification records.
- [ ] Add the required Brevo SPF/DKIM records without deleting unrelated SPF/DKIM records.
- [ ] Confirm Brevo observes the records and reports the domain as authenticated.
- [ ] Leave Gmail SMTP authorization untouched and provide the required SMTP connection parameters for the owner to enter later.

### Task 5: Final verification

**Files:**
- Read: Cloudflare DNS and email-routing state
- Read: Brevo sender-domain status
- Read: live site HTTP/HTTPS responses

- [ ] Confirm the site responds at `https://veltisnova.com` and `https://www.veltisnova.com`.
- [ ] Confirm real product listing/detail routes render from the generated catalog.
- [ ] Confirm the DNS and email records needed for inbound routing and Brevo authentication exist.
- [ ] Report any action requiring user authentication or dashboard confirmation.
