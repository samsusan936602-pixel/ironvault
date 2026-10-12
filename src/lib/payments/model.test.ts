import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAddress, verifiedState, paymentMessage } from './model';

test('approval is pending until verified against order amount and reference', () => {
  assert.equal(verifiedState('capturedPendingSettlement', 'VN1', '32.90', 'VN1', 3290), 'captured');
  assert.equal(verifiedState('settledSuccessfully', 'VN1', '32.90', 'VN1', 3290), 'settled');
  assert.equal(verifiedState('settledSuccessfully', 'VN2', '32.90', 'VN1', 3290), null);
  assert.equal(verifiedState('settledSuccessfully', 'VN1', '0.01', 'VN1', 3290), null);
  assert.equal(verifiedState('unknown', 'VN1', '32.90', 'VN1', 3290), null);
});
test('address errors identify fields instead of blaming the cart', () => {
  const address = { firstName: 'Test', lastName: 'Customer', address: '100 Test St', city: 'Test', state: 'California', zip: '12345', country: 'US' };
  assert.throws(() => validateAddress(address, true), /two-letter/);
  assert.throws(() => validateAddress({ ...address, state: 'CA', zip: 'abc' }, true), /ZIP/);
  assert.throws(() => validateAddress({ ...address, country: 'GB' }, true), /United States/);
  assert.equal(validateAddress({ ...address, state: 'CA' }, true).country, 'US');
});
test('pending feedback prevents retry and does not claim success', () => {
  assert.match(paymentMessage('pending'), /do not submit/i);
  assert.match(paymentMessage('review'), /reviewed/i);
  assert.match(paymentMessage('declined'), /bank/i);
});
