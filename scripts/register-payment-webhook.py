"""Register only this storefront's webhook; output no credentials or raw payloads."""
import base64, json, urllib.request, urllib.error, sys, pathlib, os, pwd

env = {}
for line in open('/etc/ironvault/payments.env'):
    if '=' in line:
        key, value = line.strip().split('=', 1)
        env[key] = value.strip("'")
auth = base64.b64encode((env['AUTHORIZENET_API_LOGIN_ID'] + ':' + env['AUTHORIZENET_TRANSACTION_KEY']).encode()).decode()
url = 'https://veltisnova.com/api/payments/webhook'
def api(method, path, body=None):
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request('https://api.authorize.net/rest/v1/' + path, data=data, method=method, headers={'Authorization': 'Basic ' + auth, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as error:
        print(json.dumps({'operation': method + ' ' + path, 'http': error.code}))
        raise

try:
    hooks = api('GET', 'webhooks')
    matching = [item for item in hooks if item.get('url') == url and item.get('name') != 'Storefront connectivity probe']
    probe = api('POST', 'webhooks', {'name': 'Storefront connectivity probe', 'url': url, 'status': 'inactive', 'eventTypes': ['net.authorize.customer.created']})
    probe_path = pathlib.Path('/var/lib/ironvault-payments/webhook-probe-id')
    probe_path.write_text(probe['webhookId'])
    owner = pwd.getpwnam('ironvault')
    os.chown(probe_path, owner.pw_uid, owner.pw_gid)
    os.chmod(probe_path, 0o600)
    try:
        result = api('POST', 'webhooks/' + probe['webhookId'] + '/pings')
        print(json.dumps({'probeCompleted': True, 'probe': {key: result[key] for key in ['status', 'webhookId'] if key in result}}))
    finally:
        api('DELETE', 'webhooks/' + probe['webhookId'])
        if probe_path.exists():
            probe_path.unlink()
    if '--probe-only' in sys.argv:
        print('Production webhook subscription left unchanged.')
        sys.exit(0)
    required = ['net.authorize.payment.authcapture.created', 'net.authorize.payment.void.created', 'net.authorize.payment.refund.created', 'net.authorize.payment.fraud.held', 'net.authorize.payment.fraud.approved', 'net.authorize.payment.fraud.declined']
    body = {'name': 'VELTIS NOVA orders', 'url': url, 'status': 'active', 'eventTypes': required}
    if matching:
        hook = api('PUT', 'webhooks/' + matching[0]['webhookId'], body)
    else:
        hook = api('POST', 'webhooks', body)
    print(json.dumps({'webhookId': hook.get('webhookId'), 'status': hook.get('status'), 'eventTypes': hook.get('eventTypes'), 'url': hook.get('url')}))
except Exception:
    print('Webhook registration or verification needs attention.')
    sys.exit(1)
