import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHmac } from 'node:crypto';
import { createOrder, readOrder, db } from './store';
import { POST as webhook } from '@/app/api/payments/webhook/route';
import { processPendingEvents } from './webhook-inbox';
process.env.PAYMENT_DATA_DIR=mkdtempSync(join(tmpdir(),'inbox-test-'));
process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY='ed'.repeat(64);
process.env.AUTHORIZENET_API_LOGIN_ID='unit-test'; process.env.AUTHORIZENET_TRANSACTION_KEY='unit-test';
delete process.env.BREVO_API_KEY;
test('valid callback is durably accepted during gateway outage, then reconciled on retry', async()=>{
  const address={firstName:'Test',lastName:'Buyer',address:'Test',city:'Test',state:'CA',zip:'90001',country:'US'};
  const {order}=createOrder({items:[],email:'test@example.invalid',billing:address,delivery:address,subtotal:100,shipping:0,tax:0,total:100});
  const body=JSON.stringify({notificationId:'queued-test',eventType:'net.authorize.payment.authcapture.created',payload:{id:'7654321'}});
  const signature='sha512='+createHmac('sha512',Buffer.from(process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY!,'hex')).update(body).digest('hex');
  const original=global.fetch; let queried=0;
  global.fetch=async()=>{queried++;throw new Error('offline');};
  try {
    const result=await webhook(new Request('https://example.invalid/api/payments/webhook',{method:'POST',headers:{'x-anet-signature':signature},body}));
    assert.equal(result.status,200); assert.equal(queried,0);
    await processPendingEvents();
    assert.equal(readOrder(order.id)?.state,'created');
    assert.equal((db().prepare('SELECT processed FROM events WHERE id=?').get('queued-test') as {processed:number}).processed,0);
    db().prepare('UPDATE events SET nextAttempt=0 WHERE id=?').run('queued-test');
    global.fetch=async()=>Response.json({messages:{resultCode:'Ok'},transaction:{transId:'7654321',transactionStatus:'capturedPendingSettlement',authAmount:'1.00',order:{invoiceNumber:order.id}}});
    await processPendingEvents();
    assert.equal(readOrder(order.id)?.state,'captured');
    assert.equal((db().prepare('SELECT processed FROM events WHERE id=?').get('queued-test') as {processed:number}).processed,1);
  } finally {global.fetch=original;}
});

test('unmatched signed events remain unprocessed; a mismatched amount never binds a transaction',async()=>{
  const address={firstName:'Test',lastName:'Buyer',address:'Test',city:'Test',state:'CA',zip:'90001',country:'US'};
  const {order}=createOrder({items:[],email:'test@example.invalid',billing:address,delivery:address,subtotal:100,shipping:0,tax:0,total:100});
  const original=global.fetch;
  for(const [id,reference] of [['unmatched-test','VNffffffffffffffff'],['wrong-total-test',order.id]]) {
    db().prepare('INSERT INTO events(id,received,eventType,transactionId) VALUES (?,?,?,?)').run(id,Date.now(),'net.authorize.payment.authcapture.created','123789');
    global.fetch=async()=>Response.json({messages:{resultCode:'Ok'},transaction:{transId:'123789',transactionStatus:'capturedPendingSettlement',authAmount:'0.01',order:{invoiceNumber:reference}}});
    try {await processPendingEvents();assert.equal((db().prepare('SELECT processed FROM events WHERE id=?').get(id) as {processed:number}).processed,0);assert.equal(readOrder(order.id)?.transactionId,undefined);} finally{global.fetch=original;}
  }
});
