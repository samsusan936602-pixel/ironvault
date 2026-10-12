import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHmac } from 'node:crypto';
import { createOrder, readOrder } from './store';
import { cartIdentity } from './cart';
import { POST as pay } from '@/app/api/payments/orders/[id]/pay/route';
import { POST as webhook } from '@/app/api/payments/webhook/route';
process.env.PAYMENT_DATA_DIR = mkdtempSync(join(tmpdir(), 'payment-flow-'));
process.env.PAYMENTS_ENABLED = 'true';
process.env.AUTHORIZENET_API_LOGIN_ID = 'unit-test';
process.env.AUTHORIZENET_TRANSACTION_KEY = 'unit-test';
process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY = 'cd'.repeat(64);
delete process.env.BREVO_API_KEY;
const address = { firstName: 'Test', lastName: 'Buyer', address: '100 Test St', city: 'Test', state: 'CA', zip: '90001', country: 'US' };
test('duplicate clicks charge once; verified details confirm capture; duplicate signed webhooks are idempotent', async () => {
  const { order, accessToken } = createOrder({ subtotal: 2495, shipping: 795, tax: 0, total: 3290, email: 'test@example.invalid', billing: address, delivery: address, items: [] });
  const originalFetch = global.fetch; let charges = 0;
  global.fetch = async (_url, options) => {
    const payload = JSON.parse(String(options?.body));
    if (payload.createTransactionRequest) {
      charges++;
      assert.equal(payload.createTransactionRequest.transactionRequest.amount, '32.90');
      assert.equal(payload.createTransactionRequest.transactionRequest.tax.amount, '0.00');
      assert.equal(payload.createTransactionRequest.transactionRequest.payment.creditCard, undefined);
      return Response.json({ messages: { resultCode: 'Ok' }, transactionResponse: { transId: '123456', responseCode: '1' } });
    }
    return Response.json({ messages: { resultCode: 'Ok' }, transaction: { transId: '123456', transactionStatus: 'capturedPendingSettlement', authAmount: '32.90', order: { invoiceNumber: order.id } } });
  };
  try {
    const stale = new Request(`https://veltisnova.com/api/payments/orders/${order.id}/pay`, { method: 'POST', headers: { origin: 'https://veltisnova.com', 'content-type': 'application/json', 'x-order-access': accessToken, 'x-cart-identity': 'different' }, body: '{}' });
    assert.equal((await pay(stale, { params: Promise.resolve({id: order.id}) })).status, 409);
    assert.equal(charges, 0);
    const request = () => new Request(`https://veltisnova.com/api/payments/orders/${order.id}/pay`, { method: 'POST', headers: { origin: 'https://veltisnova.com', 'content-type': 'application/json', 'x-order-access': accessToken, 'x-cart-identity': encodeURIComponent(cartIdentity(order.items)) }, body: JSON.stringify({ dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT', dataValue: 'unit-test-token-not-a-real-card' }) });
    await Promise.all([pay(request(), { params: Promise.resolve({ id: order.id }) }), pay(request(), { params: Promise.resolve({ id: order.id }) })]);
    assert.equal(charges, 1);
    assert.equal(readOrder(order.id)?.state, 'captured');
    const body = JSON.stringify({ notificationId: 'unit-test-event', eventType: 'net.authorize.payment.authcapture.created', payload: { id: '123456' } });
    const signature = 'sha512=' + createHmac('sha512', Buffer.from(process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY!, 'hex')).update(body).digest('hex');
    const event = (sign: string) => new Request('https://veltisnova.com/api/payments/webhook', { method: 'POST', headers: { 'x-anet-signature': sign }, body });
    assert.equal((await webhook(event(signature))).status, 200);
    assert.equal((await webhook(event(signature))).status, 200);
    assert.equal((await webhook(event('invalid'))).status, 401);
    assert.equal(charges, 1);
  } finally { global.fetch = originalFetch; }
});

test('declines, errors, reviews and ambiguous network outcomes remain distinct and cannot charge twice', async () => {
  const originalFetch = global.fetch;
  for (const [responseCode, expected] of [['2','declined'],['3','failed'],['4','review'],['timeout','pending'],['mismatch','pending'],['duplicate','pending']] as const) {
    const { order, accessToken } = createOrder({subtotal:2495,shipping:795,tax:0,total:3290,email:'test@example.invalid',billing:address,delivery:address,items:[]});
    let charges = 0;
    global.fetch = async (_url, options) => {
      const payload = JSON.parse(String(options?.body));
      if (payload.createTransactionRequest) {
        charges++;
        if (responseCode === 'timeout') throw new Error('Network timeout');
        if (responseCode === 'duplicate') return Response.json({messages:{resultCode:'Error'},transactionResponse:{responseCode:'3',transId:'654321'}});
        return Response.json({messages:{resultCode:'Ok'},transactionResponse:{responseCode:responseCode === 'mismatch' ? '1' : responseCode,transId:['4','mismatch'].includes(responseCode) ? '654321' : '0'}});
      }
      if (responseCode === 'duplicate') throw new Error('Transaction verification unavailable');
      return Response.json({messages:{resultCode:'Ok'},transaction:{transId:'654321',transactionStatus:responseCode === '4' ? 'FDSPendingReview' : 'capturedPendingSettlement',authAmount:responseCode === 'mismatch' ? '1.00' : '32.90',order:{invoiceNumber:order.id}}});
    };
    try {
      const makeRequest = () => new Request(`https://veltisnova.com/api/payments/orders/${order.id}/pay`,{method:'POST',headers:{origin:'https://veltisnova.com','content-type':'application/json','x-order-access':accessToken,'x-cart-identity':encodeURIComponent(cartIdentity(order.items))},body:JSON.stringify({dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'unit-test-only-no-card-details'})});
      await pay(makeRequest(),{params:Promise.resolve({id:order.id})});
      assert.equal(readOrder(order.id)?.state, expected);
      await pay(makeRequest(),{params:Promise.resolve({id:order.id})});
      assert.equal(charges,1);
    } finally { global.fetch = originalFetch; }
  }
});
