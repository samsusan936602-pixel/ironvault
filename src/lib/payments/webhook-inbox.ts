import 'server-only';
import { details } from './gateway';
import { db, forTransaction, readOrder, updateOrder } from './store';
import { eventLog, notify, reconcile } from './service';
import { verifiedState } from './model';

export async function processPendingEvents(limit=20, budgetMs=45000) {
  const started=Date.now(); let processed=0, deferred=0;
  const events=db().prepare('SELECT id,eventType,transactionId,attempts FROM events WHERE processed=0 AND nextAttempt<=? ORDER BY received LIMIT ?').all(Date.now(),limit) as {id:string;eventType:string;transactionId:string;attempts:number}[];
  for (const event of events) {
    if(Date.now()-started>budgetMs) break;
    // Lease prevents two worker invocations from processing the same delivery at once.
    if(Number(db().prepare('UPDATE events SET nextAttempt=? WHERE id=? AND processed=0 AND nextAttempt<=?').run(Date.now()+120000,event.id,Date.now()).changes)!==1) continue;
    try {
      const transaction=await details(event.transactionId);
      if(String(transaction.transId)!==event.transactionId) throw new Error('Transaction mismatch.');
      const order=readOrder(transaction.order?.invoiceNumber??'')??forTransaction(transaction.refTransId??event.transactionId);
      if(!order) throw new Error('Unmatched order.');
      if(transaction.refTransId && transaction.refTransId===order.transactionId && ['refundPendingSettlement','refundSettledSuccessfully'].includes(transaction.transactionStatus??'')) {
        const amount=Number(transaction.authAmount??transaction.settleAmount);
        const cents=Math.round(amount*100);
        if(!Number.isFinite(amount)||cents<=0||cents>order.total) throw new Error('Refund mismatch.');
        const refunded=updateOrder(order.id,current=>{
          if(current.transactionId!==transaction.refTransId) throw new Error('Transaction mismatch.');
          current.refunds={...current.refunds,[event.transactionId]:cents};
          if(Object.values(current.refunds).reduce((sum,value)=>sum+value,0)>current.total) throw new Error('Refund mismatch.');
          current.state='refunded'; current.providerStatus=transaction.transactionStatus; current.lastChecked=Date.now();
        });
        await notify(refunded).catch(()=>undefined);
      } else {
        // Bind the transaction only after BOTH its reference and amount are verified.
        if(!verifiedState(transaction.transactionStatus??'',transaction.order?.invoiceNumber??'',String(transaction.authAmount??transaction.settleAmount??''),order.id,order.total)) throw new Error('Payment mismatch.');
        const current=updateOrder(order.id,current=>{
          if(current.transactionId && current.transactionId!==event.transactionId) throw new Error('Transaction mismatch.');
          current.transactionId=event.transactionId;
        });
        await reconcile(current);
      }
      await eventLog(readOrder(order.id)!,event.eventType);
      db().prepare("UPDATE events SET processed=1,attempts=attempts+1,lastError='' WHERE id=?").run(event.id);
      processed++;
    } catch {
      // Store only a diagnostic category, never provider response/card/customer data.
      db().prepare('UPDATE events SET attempts=attempts+1,nextAttempt=?,lastError=? WHERE id=?').run(Date.now()+Math.min(3600000,60000*2**Math.min(event.attempts,6)),'verification_pending',event.id);
      deferred++;
    }
  }
  return {processed,deferred};
}
