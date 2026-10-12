# ASV Preflight Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish an evidence-backed, externally verifiable security baseline for the DNS-only scan host without claiming PCI ASV compliance.

**Architecture:** Keep the Next.js application bound to loopback and expose it only through Nginx on 80/443. Use `scan.veltisnova.com` as a DNS-only hostname that reflects the production storefront, while preserving Cloudflare email routing and the proxied production hostname.

**Tech Stack:** Alibaba Cloud Linux 3, systemd, Nginx, Next.js 16, Cloudflare DNS, Let’s Encrypt.

---

### Task 1: Capture the baseline and enumerate reachable services

**Files:**
- Create: `docs/superpowers/plans/2026-08-31-asv-preflight-hardening.md`
- Inspect: `/etc/nginx/conf.d/*.conf`, `/etc/systemd/system/ironvault.service`, `src/app/api/**/route.ts`, `next.config.ts`

- [ ] **Step 1: Capture server and listener state without reading secrets**

Run on the source server:

```bash
date; hostname; uname -a; cat /etc/os-release
nginx -v; nginx -V; systemctl status nginx --no-pager
ps aux | grep -Ei '[n]ginx|[n]ode|[a]pache|[c]addy|[d]ocker'
ss -lntp; firewall-cmd --list-all || true; nft list ruleset || true; iptables -S || true
```

Expected: Nginx listens only on 80/443, and Next.js listens on `127.0.0.1:3000`.

- [ ] **Step 2: Perform genuine external checks**

Run from a machine other than the source server:

```bash
Resolve-DnsName scan.veltisnova.com -Type A -Server 1.1.1.1
curl --noproxy '*' -fsSI https://scan.veltisnova.com/
```

Expected: the hostname resolves directly to the Alibaba public IP and HTTPS returns 200.

### Task 2: Back up and apply only confirmed Nginx hardening

**Files:**
- Backup: `/root/asv-preflight-backups/<timestamp>/etc-nginx.tgz`
- Modify only if audit confirms absence: `/etc/nginx/conf.d/ironvault.conf`, `/etc/nginx/conf.d/scan.veltisnova.com.conf`

- [ ] **Step 1: Back up before configuration changes**

```bash
backup_dir=/root/asv-preflight-backups/$(date +%Y%m%d-%H%M%S)
mkdir -p "$backup_dir"
tar -C /etc -czf "$backup_dir/etc-nginx.tgz" nginx
```

- [ ] **Step 2: Add narrowly scoped response headers only after runtime inspection**

Use Nginx `add_header ... always` directives for `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and an appropriate `Permissions-Policy`. Do not add an enforcing CSP until Stripe’s required browser origins have been inventoried and validated.

- [ ] **Step 3: Validate before reload**

```bash
nginx -t && systemctl reload nginx && systemctl is-active nginx
```

Expected: syntax check succeeds and Nginx remains active.

### Task 3: Fix confirmed application-facing risks

**Files:**
- Inspect/modify as supported by evidence: `src/app/api/stripe/checkout-session/route.ts`, `src/app/api/stripe/webhook/route.ts`, `next.config.ts`
- Test: `src/lib/checkout.test.ts`

- [ ] **Step 1: Inventory server routes and secret boundaries**

```powershell
rg -n "process\.env|NEXT_PUBLIC_|request\.json\(|request\.text\(|dangerouslySetInnerHTML|postMessage|innerHTML|eval\(|new Function|Access-Control-Allow-Origin" src next.config.ts
```

Expected: no secret is client-exposed and Stripe webhook verification operates over the raw request body.

- [ ] **Step 2: Apply minimal route validation/origin checks only where evidence identifies a gap**

Keep the checkout endpoint usable to guests, restrict accepted item identifiers and quantities, and never log request credentials or Stripe client secrets.

- [ ] **Step 3: Verify app behavior**

```powershell
npm run lint
npm run test:checkout
npm run build
```

Expected: each command exits 0.

### Task 4: Recheck public exposure and document residual controls

**Files:**
- Update: `docs/superpowers/plans/2026-08-31-asv-preflight-hardening.md`

- [ ] **Step 1: Verify TCP reachability externally**

```powershell
$ports = 22,80,443,3000,3389
foreach ($port in $ports) {
  $c = [System.Net.Sockets.TcpClient]::new()
  try { $a=$c.BeginConnect('47.90.168.51',$port,$null,$null); "$port=" + ($(if($a.AsyncWaitHandle.WaitOne(5000) -and $c.Connected){'open'}else{'closed_or_filtered'})) } finally { $c.Dispose() }
}
```

Expected: 80/443 open, 3000/3389 closed or filtered. Do not close SSH until a cloud-console or bastion path has been verified.

- [ ] **Step 2: Record non-server prerequisites**

Document that a new ASV report, actual scan scope validation, Special Note declarations, and the platform/ASV approval process remain outside server hardening.

---

## Execution record — 2026-08-31

- Completed the source-server baseline and external checks using `scan.veltisnova.com` as the DNS-only target. It resolves to `47.90.168.51`, has no observed AAAA record, and serves the storefront directly over HTTPS.
- Backed up Nginx before modification at `/root/asv-preflight-backups/20260831-155949/etc-nginx.tgz` and added `nosniff`, clickjacking, referrer, and device-permission headers to only the VELTIS NOVA virtual hosts. Nginx validation succeeded before reload.
- Backed up the deployed application source at `/root/asv-preflight-backups/20260831-161139/ironvault-app-source.tgz`, upgraded Next.js to `16.3.3`, applied the dependency lockfile fixes, rebuilt, and restarted `ironvault` successfully.
- Added a bounded Stripe Checkout session-ID validator and explicit `Cache-Control: no-store` on the public session-status route. The checkout test suite passes and production dependency audit reports zero vulnerabilities.
- External TLS checks: TLS 1.0/1.1 rejected; TLS 1.2/1.3 accepted. Public 80/443 are open; 3000 and 3389 are closed or filtered.
- Blocking item: public TCP 22 remains open. `aliyun.service` is active, but a successful Alibaba Workbench/Cloud Assistant login has not been independently verified; therefore SSH was not restricted to avoid locking out administration or other websites hosted on this ECS.
