"""Read-only checks for a known order transaction; output no card or customer data."""
import json, pathlib, urllib.request, urllib.error, sys
env={}
for line in pathlib.Path('/etc/ironvault/payments.env').read_text().splitlines():
    if '=' in line:
        key,value=line.split('=',1);env[key]=value.strip().strip("'")
auth={'name':env['AUTHORIZENET_API_LOGIN_ID'],'transactionKey':env['AUTHORIZENET_TRANSACTION_KEY']}
request=urllib.request.Request('https://api.authorize.net/xml/v1/request.api',data=json.dumps({'getTransactionDetailsRequest':{'merchantAuthentication':auth,'transId':'121818984659'}}).encode(),headers={'Content-Type':'application/json'})
with urllib.request.urlopen(request,timeout=25) as response:
    result=json.loads(response.read().decode('utf-8-sig'))
transaction=result.get('transaction',{})
print(json.dumps({'transaction':{k:transaction.get(k) for k in ('transId','transactionStatus','responseCode','responseReasonCode','authAmount','settleAmount','submitTimeUTC')},'invoiceMatches':transaction.get('order',{}).get('invoiceNumber')=='VN25e50818a75eaf4e'}))
# Verify email account access without sending a new message.
key=env.get('BREVO_API_KEY')
if key:
    request=urllib.request.Request('https://api.brevo.com/v3/account',headers={'api-key':key,'accept':'application/json'})
    try:
        with urllib.request.urlopen(request,timeout=15) as response:
            response.read();print(json.dumps({'notificationAccountHttp':response.status}))
    except urllib.error.HTTPError as error:
        try:
            payload=json.loads(error.read());code=payload.get('code')
        except Exception:code=None
        print(json.dumps({'notificationAccountHttp':error.code,'providerCode':code}))
