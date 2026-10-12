import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrder, readOrder, saveOrder, claimPayment } from './store';
import { reconcile, publicOrder } from './service';
process.env.PAYMENT_DATA_DIR = mkdtempSync(join(tmpdir(), 'payment-reliability-'));
process.env.AUTHORIZENET_API_LOGIN_ID = 'unit-test';
process.env.AUTHORIZENET_TRANSACTION_KEY = 'unit-test';
delete process.env.BREVO_API_KEY;
const address = {firstName:'Test',lastName:'Order',address:'Test',city:'Test',state:'CA',zip:'90001',country:'US'};
const make = () => createOrder({items:[],email:'test@example.invalid',billing:address,delivery:address,subtotal:100,shipping:0,tax:0,total:100}).order;
test('every order mutation has a strictly increasing revision', () => {
  const order = make();
  const first = publicOrder(order).revision;
  assert.equal(typeof first, 'number');
  claimPayment(order);
  assert.ok(publicOrder(readOrder(order.id)!).revision > first);
});
test('a stale writer cannot overwrite a confirmed order', () => {
  const stale = make();
  claimPayment(stale);
  const current = readOrder(stale.id)!;
  current.state = 'captured'; saveOrder(current);
  stale.state = 'created';
  assert.throws(() => saveOrder(stale), /changed/i);
  assert.equal(readOrder(stale.id)?.state, 'captured');
});
test('late transaction details cannot regress captured to review or settled to captured', async () => {
  const order = make(); order.state = 'captured'; order.transactionId = '567890'; saveOrder(order);
  const original = global.fetch;
  let status = 'FDSPendingReview';
  global.fetch = async () => Response.json({messages:{resultCode:'Ok'},transaction:{transId:'567890',transactionStatus:status,authAmount:'1.00',order:{invoiceNumber:order.id}}});
  try {
    assert.equal((await reconcile(readOrder(order.id)!)).state, 'captured');
    status = 'settledSuccessfully'; await reconcile(readOrder(order.id)!);
    status = 'capturedPendingSettlement';
    assert.equal((await reconcile(readOrder(order.id)!)).state, 'settled');
  } finally {global.fetch = original;}
});
test('mismatched transaction ID cannot confirm payment', async () => {
  const order = make(); order.state = 'pending'; order.transactionId = '567891'; saveOrder(order);
  const original = global.fetch;
  global.fetch = async () => Response.json({messages:{resultCode:'Ok'},transaction:{transId:'999999',transactionStatus:'capturedPendingSettlement',authAmount:'1.00',order:{invoiceNumber:order.id}}});
  try {await assert.rejects(reconcile(order)); assert.equal(readOrder(order.id)?.state,'pending');} finally {global.fetch=original;}
});
test('provider settlement errors do not refresh an old success as newly verified', async()=>{
  const order=make();order.state='captured';order.transactionId='567892';order.lastChecked=123;saveOrder(order);
  const original=global.fetch;
  global.fetch=async()=>Response.json({messages:{resultCode:'Ok'},transaction:{transId:'567892',transactionStatus:'settlementError',authAmount:'1.00',order:{invoiceNumber:order.id}}});
  try {await assert.rejects(reconcile(order));assert.equal(readOrder(order.id)?.lastChecked,123);assert.equal(readOrder(order.id)?.state,'captured');} finally {global.fetch=original;}
});
