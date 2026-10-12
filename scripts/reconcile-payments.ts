import { db, updateOrder, type Order } from '../src/lib/payments/store';
import { gateway } from '../src/lib/payments/gateway';
import { reconcile, notify } from '../src/lib/payments/service';
import { processPendingEvents } from '../src/lib/payments/webhook-inbox';

async function run() {
  const eventResults=await processPendingEvents();
  const deadline=Date.now()+120000;
  const rows = db().prepare("SELECT data FROM orders WHERE state IN ('pending','review','authorized','captured') LIMIT 1000").all() as { data: string }[];
  let unsettled: Awaited<ReturnType<typeof gateway>> | undefined;
  let checked = 0, pending = 0;
  for (const row of rows) {
    if(Date.now()>deadline) break;
    const order = JSON.parse(row.data) as Order;
    try {
      if (!order.transactionId) {
        unsettled ??= await gateway('getUnsettledTransactionListRequest', { paging: { limit: 1000, offset: 1 } });
        const match = unsettled.transactions?.filter(transaction => transaction.invoiceNumber === order.id);
        if (match?.length === 1) { updateOrder(order.id,current=>{if(!current.transactionId) current.transactionId=match[0].transId;}); order.transactionId=match[0].transId; }
      }
      if (order.transactionId) { await reconcile(order); checked++; } else pending++;
    } catch { pending++; }
  }
  const notices = db().prepare('SELECT DISTINCT orders.data FROM notices JOIN orders ON substr(notices.id,1,18)=orders.id WHERE notices.sent=0 LIMIT 100').all() as { data: string }[];
  for (const row of notices) { try { await notify(JSON.parse(row.data)); } catch {} }
  console.log(JSON.stringify({ checked, pending, ...eventResults }));
}
run().catch(() => { console.error('Payment reconciliation requires attention.'); process.exitCode = 1; });
