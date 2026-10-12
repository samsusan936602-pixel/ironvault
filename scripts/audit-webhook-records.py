"""Read-only audit of this site's webhook history, with allowlisted output only."""
import base64, collections, datetime, gzip, json, pathlib, re, sqlite3, urllib.request, urllib.parse

env = {}
for line in pathlib.Path('/etc/ironvault/payments.env').read_text().splitlines():
    if '=' in line:
        key, value = line.split('=', 1)
        env[key] = value.strip().strip("'")
auth = base64.b64encode((env['AUTHORIZENET_API_LOGIN_ID'] + ':' + env['AUTHORIZENET_TRANSACTION_KEY']).encode()).decode()
def api(path):
    request = urllib.request.Request('https://api.authorize.net/rest/v1/' + path, headers={'Authorization': 'Basic ' + auth})
    with urllib.request.urlopen(request, timeout=25) as response:
        return json.load(response)

hooks = api('webhooks')
ours = [h for h in hooks if h.get('url') == 'https://veltisnova.com/api/payments/webhook']
hook_ids = {h['webhookId'] for h in ours}
print(json.dumps({'auditUTC':datetime.datetime.utcnow().isoformat()+'Z','matchingHooks':[{'id':h['webhookId'],'status':h['status'],'events':h['eventTypes']} for h in ours]}))
start = (datetime.datetime.utcnow() - datetime.timedelta(days=30)).strftime('%Y-%m-%d')
history = []; account_count = 0; exhausted = False
for offset in range(0, 10000, 100):
    result = api('notifications?' + urllib.parse.urlencode({'from_date':start,'offset':offset,'limit':100}))
    entries = result.get('notifications', []) if isinstance(result, dict) else result
    account_count += len(entries)
    history.extend(n for n in entries if n.get('webhookId') in hook_ids)
    if len(entries) < 100:
        exhausted = True; break
print(json.dumps({'historyFrom':start,'accountNotificationsRead':account_count,'historyComplete':exhausted,'siteNotifications':len(history),'deliveryStatuses':dict(collections.Counter(n.get('deliveryStatus') for n in history)),'events':dict(collections.Counter(n.get('eventType') for n in history))}))
for entry in history[-30:]:
    detail = api('notifications/' + entry['notificationId'])
    print(json.dumps({'notification':{k:entry.get(k) for k in ('notificationId','eventDate','eventType','deliveryStatus')},'attempts':[{'statusCode':x.get('statusCode'),'retryDate':x.get('retryDate')} for x in detail.get('retryLog',{}).get('logs',[])]}))

connection = sqlite3.connect('file:/var/lib/ironvault-payments/orders.sqlite?mode=ro',uri=True)
connection.row_factory = sqlite3.Row
print(json.dumps({'orderCounts':[dict(x) for x in connection.execute('SELECT state,count(*) AS count FROM orders GROUP BY state')], 'events':[dict(x) for x in connection.execute('SELECT eventType,processed,count(*) AS count FROM events GROUP BY eventType,processed')], 'notices':[dict(x) for x in connection.execute('SELECT sent,count(*) AS count FROM notices GROUP BY sent')]}))
for row in connection.execute('SELECT id,received,eventType,transactionId,processed FROM events ORDER BY received DESC LIMIT 30'):
    entry = dict(row)
    entry['receivedUTC']=datetime.datetime.utcfromtimestamp(entry['received']/1000).isoformat()+'Z'
    print(json.dumps({'storedEvent':entry}))
for row in connection.execute('SELECT id,state,data FROM orders ORDER BY rowid DESC LIMIT 30'):
    order = json.loads(row['data'])
    print(json.dumps({'order':{'id':row['id'],'state':row['state'],**{k:order.get(k) for k in ('created','updated','lastChecked','transactionId','responseCode','total')}}}))
connection.close()
codes = collections.Counter(); recent = []
for path in pathlib.Path('/var/log/nginx').glob('access.log*'):
    opener = gzip.open if path.suffix == '.gz' else open
    with opener(str(path), 'rt', errors='replace') as log:
        for line in log:
            if 'POST /api/payments/webhook ' not in line: continue
            match = re.search(r'\[([^]]+)\] "POST /api/payments/webhook [^" ]+" (\d{3})',line)
            if match:
                codes[match.group(2)] += 1
                recent.append({'time':match.group(1),'http':int(match.group(2))})
print(json.dumps({'nginxCallbackHttpCounts':dict(codes),'recentCallbackHttp':recent[-20:]}))
