"""Read-only merchant and webhook checks; credentials and customer data stay private."""
import base64, json, urllib.request, sys
env = {}
for line in open('/etc/ironvault/payments.env'):
    if '=' in line:
        key, value = line.strip().split('=',1)
        env[key] = value.strip("'")
auth = {'name': env['AUTHORIZENET_API_LOGIN_ID'], 'transactionKey': env['AUTHORIZENET_TRANSACTION_KEY']}
try:
    for operation in ('authenticateTestRequest','getMerchantDetailsRequest'):
        request = urllib.request.Request('https://api.authorize.net/xml/v1/request.api', data=json.dumps({operation: {'merchantAuthentication': auth}}).encode(), headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(request, timeout=25) as response:
            value = json.loads(response.read().decode('utf-8-sig'))
        result = {'operation': operation, 'result': value.get('messages',{}).get('resultCode')}
        if operation == 'getMerchantDetailsRequest':
            result.update({'live':value.get('isTestMode') is False, 'processorConfigured': bool(value.get('processors')), 'currencies':value.get('currencies'), 'cards':value.get('paymentMethods'), 'clientKeyMatches':value.get('publicClientKey') == env.get('AUTHORIZENET_PUBLIC_CLIENT_KEY')})
        print(json.dumps(result))
    header = base64.b64encode((auth['name']+':'+auth['transactionKey']).encode()).decode()
    request = urllib.request.Request('https://api.authorize.net/rest/v1/webhooks',headers={'Authorization':'Basic '+header})
    with urllib.request.urlopen(request,timeout=25) as response:
        hooks = json.load(response)
    ours = [h for h in hooks if h.get('url')=='https://veltisnova.com/api/payments/webhook']
    print(json.dumps({'matchingWebhooks':len(ours), 'webhooks':[{'active':h.get('status')=='active', 'events':h.get('eventTypes')} for h in ours], 'paymentsEnabled':env.get('PAYMENTS_ENABLED')=='true', 'notificationConfigured':bool(env.get('BREVO_API_KEY') and env.get('ORDER_NOTIFICATION_EMAIL'))}))
except Exception:
    print('Read-only gateway audit could not complete.'); sys.exit(1)
