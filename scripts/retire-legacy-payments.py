"""Disable only legacy webhook URLs owned by this storefront, then retire its env file."""
import json, pathlib, urllib.request, urllib.parse, sys
path = pathlib.Path('/etc/ironvault/stripe.env')
if not path.exists():
    print('Legacy payment environment already retired.')
    sys.exit(0)
values = {}
for line in path.read_text().splitlines():
    if '=' in line:
        key, value = line.split('=', 1)
        values[key] = value.strip().strip('"').strip("'")
secret = values.get('STRIPE_SECRET_KEY')
count = 0
if secret:
    try:
        request = urllib.request.Request('https://api.stripe.com/v1/webhook_endpoints?limit=100', headers={'Authorization': 'Bearer ' + secret})
        with urllib.request.urlopen(request, timeout=20) as response:
            endpoints = json.load(response)
        for endpoint in endpoints.get('data', []):
            parsed = urllib.parse.urlparse(endpoint.get('url', ''))
            if parsed.hostname in ('veltisnova.com', 'www.veltisnova.com', 'scan.veltisnova.com') and parsed.path == '/api/stripe/webhook':
                update = urllib.request.Request('https://api.stripe.com/v1/webhook_endpoints/' + endpoint['id'], data=b'disabled=true', headers={'Authorization': 'Bearer ' + secret})
                with urllib.request.urlopen(update, timeout=20):
                    count += 1
    except Exception:
        print('Legacy remote webhook cleanup requires account access; environment retained pending cleanup.')
        sys.exit(1)
path.unlink()
print(json.dumps({'legacyWebhooksDisabled': count, 'legacyEnvironmentRemoved': True}))
