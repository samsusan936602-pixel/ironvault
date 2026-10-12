"""Run as root on the origin; read credentials from stdin, never print them."""
import json, os, pathlib, sys, urllib.request

values = json.load(sys.stdin)
authentication = {"name": values["AUTHORIZENET_API_LOGIN_ID"], "transactionKey": values["AUTHORIZENET_TRANSACTION_KEY"]}
for operation in ("authenticateTestRequest", "getMerchantDetailsRequest"):
    payload = json.dumps({operation: {"merchantAuthentication": authentication}}).encode()
    request = urllib.request.Request("https://api.authorize.net/xml/v1/request.api", data=payload, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            result = json.loads(response.read().decode("utf-8-sig"))
        if result.get("messages", {}).get("resultCode") != "Ok":
            raise ValueError("Authentication failed")
        if operation == "getMerchantDetailsRequest":
            if result.get("isTestMode") is not False or "USD" not in result.get("currencies", []) or not result.get("processors"):
                raise ValueError("Merchant not ready")
            if result.get("publicClientKey") != values["AUTHORIZENET_PUBLIC_CLIENT_KEY"]:
                raise ValueError("Client key mismatch")
    except Exception:
        print("Merchant verification failed; configuration not installed.")
        sys.exit(1)

previous = pathlib.Path('/etc/ironvault/stripe.env')
if previous.exists():
    for line in previous.read_text().splitlines():
        if '=' in line:
            key, value = line.split('=', 1)
            if key in ('BREVO_API_KEY', 'ORDER_NOTIFICATION_EMAIL', 'ORDER_NOTIFICATION_FROM_EMAIL', 'NEXT_PUBLIC_SITE_URL'):
                values[key] = value.strip().strip('"').strip("'")
values['PAYMENT_DATA_DIR'] = '/var/lib/ironvault-payments'
values['PAYMENT_EVENT_LOG_PATH'] = '/var/lib/ironvault-payments/payment-events.ndjson'
values['PAYMENTS_ENABLED'] = 'true'
path = '/etc/ironvault/payments.env'
os.umask(0o077)
with open(path, 'w') as output:
    for key, value in values.items():
        if '\n' in value or "'" in value: raise ValueError('Invalid configuration value')
        output.write(f"{key}='{value}'\n")
print('Merchant verification passed; private server configuration installed.')
