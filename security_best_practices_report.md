# ASV Preflight Security Report

## Executive summary

The VELTIS NOVA scan host is ready for a new external review only after public SSH is restricted through Alibaba Cloud. The website and payment flow are healthy, but TCP/22 remains publicly reachable, so this report does **not** recommend initiating an ASV scan yet. No ASV PDF or CSV was supplied; this is a preventive baseline, not an ASV findings disposition.

## Scope and limitations

- Target reviewed: `scan.veltisnova.com`, a DNS-only hostname resolving to `47.90.168.51`.
- Email MX records were not modified.
- No scan report, platform scope declaration, Special Note declaration, attestation, ASV approval, or AoSC was available.
- This work does not assert PCI compliance or ASV approval.

## Findings

### ASV-PRE-001 — Public SSH remains exposed

- Severity: High for ASV preflight
- Evidence: external TCP checks found `22=open`; source listener inventory shows `sshd` bound to `0.0.0.0:22` and `[::]:22`.
- Impact: the source IP can be scanned for OpenSSH findings and presents an unnecessary public management surface.
- Required fix: first perform a real Alibaba Workbench or Cloud Assistant login. Then remove `0.0.0.0/0` and `::/0` SSH rules in every relevant Alibaba security group and restrict SSH to the verified management source/bastion. Re-run the external test and require `22=closed_or_filtered`.
- Why not changed: this ECS also hosts other sites, and a console-based recovery channel was not independently verified.

### ASV-PRE-002 — Application and dependency baseline hardened

- Severity: Remediated
- Locations: `package.json`, `src/lib/checkout.ts`, `src/app/api/stripe/checkout-session/route.ts`, `src/app/api/stripe/checkout-session/[sessionId]/route.ts`.
- Changes: upgraded Next.js to `16.3.3`, locked `nanoid` to `3.3.18`, bounded public checkout-session identifiers, set `Cache-Control: no-store` for session-status responses, and replaced raw checkout startup errors with a generic client message.
- Verification: local and production builds succeeded; checkout tests passed; production and full `npm audit` both reported zero vulnerabilities.

### ASV-PRE-003 — Source web headers and TLS hardened

- Severity: Remediated
- Locations: `/etc/nginx/conf.d/ironvault.conf`, `/etc/nginx/conf.d/scan.veltisnova.com.conf`.
- Changes: disabled Nginx version tokens for these virtual hosts; added `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and limited `Permissions-Policy`; hid Next.js `X-Powered-By` upstream header.
- Verification: `nginx -t` succeeded before reload. External checks observed these headers, TLS 1.0/1.1 rejection, TLS 1.2/1.3 success, and HTTP 200 over the scan hostname.
- Note: an enforcing CSP was intentionally not added without a complete Stripe payment-page resource inventory. A permissive or untested CSP is not an acceptable substitute.

## Backups

- Nginx: `/root/asv-preflight-backups/20260831-155949/etc-nginx.tgz`
- Application source and lockfile: `/root/asv-preflight-backups/20260831-161139/ironvault-app-source.tgz`

## External verification evidence

- DNS: `scan.veltisnova.com` resolves directly to `47.90.168.51`; no AAAA record observed.
- Reachable: TCP 80 and 443.
- Not reachable: TCP 3000 and 3389.
- TLS: 1.0 and 1.1 rejected; 1.2 and 1.3 accepted.
- Browser smoke test: anonymous visitor added a product to cart and loaded the Stripe embedded checkout without submitting a payment.

## Non-server prerequisites

1. Verify a real Workbench/Cloud Assistant management session, then restrict public SSH.
2. Submit a new ASV scan for `scan.veltisnova.com`; interpret findings from the actual PDF and CSV only.
3. Complete platform scope validation, Special Note declarations, disputes where applicable, and final ASV/merchant attestation.
4. Obtain the final AoSC before claiming PCI compliance.

## Conclusion

**C. 仍有公网暴露，不建议重新扫描。** Resolve public TCP/22 exposure first. A later new ASV report and the required platform workflow remain necessary even after that remediation.
