export type State = 'created' | 'pending' | 'review' | 'authorized' | 'captured' | 'settled' | 'declined' | 'failed' | 'voided' | 'refunded';
export type Address = { firstName: string; lastName: string; address: string; city: string; state: string; zip: string; country: string };
const states = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));
export function validateAddress(value: unknown, shipping: boolean): Address {
  if (!value || typeof value !== 'object') throw new Error('Enter a complete address.');
  const result = {} as Address;
  for (const field of ['firstName', 'lastName', 'address', 'city', 'state', 'zip', 'country'] as const) {
    const entry = (value as Record<string, unknown>)[field];
    if (typeof entry !== 'string' || !entry.trim() || entry.length > (field === 'address' ? 60 : 50)) throw new Error(`Check your address: ${field}.`);
    result[field] = entry.trim();
  }
  result.country = result.country.toUpperCase();
  if (shipping && result.country !== 'US') throw new Error('Shipping is available only within the United States.');
  if (!/^[A-Z]{2}$/.test(result.country)) throw new Error('Use a two-letter country code.');
  if (result.country === 'US') {
    result.state = result.state.toUpperCase();
    if (!states.has(result.state)) throw new Error('Use a valid two-letter U.S. state abbreviation.');
    if (!/^\d{5}(-\d{4})?$/.test(result.zip)) throw new Error('Enter a valid U.S. ZIP code.');
  }
  return result;
}
export function verifiedState(status: string, invoice: string, amount: string, expectedInvoice: string, expectedCents: number): State | null {
  if (invoice !== expectedInvoice || !/^\d+(\.\d{1,2})?$/.test(amount) || Math.round(Number(amount) * 100) !== expectedCents) return null;
  const map: Record<string, State> = { authorizedPendingCapture: 'authorized', capturedPendingSettlement: 'captured', settledSuccessfully: 'settled', FDSAuthorizedPendingReview: 'review', FDSPendingReview: 'review', declined: 'declined', voided: 'voided', failedReview: 'declined', couldNotVoid: 'pending', expired: 'failed', settlementError: 'pending', generalError: 'pending', refundPendingSettlement: 'refunded', refundSettledSuccessfully: 'refunded' };
  return map[status] ?? null;
}
export function paymentMessage(state: State): string {
  const messages: Record<State, string> = {
    created: 'Your order is ready for payment.',
    pending: 'Your payment is being verified. Please do not submit another payment.',
    review: 'Your payment is being reviewed. Please do not submit another payment.',
    authorized: 'Your payment is authorized and awaiting capture. Please do not submit another payment.',
    captured: 'Payment confirmed. Your order has been received.',
    settled: 'Payment confirmed. Your order has been received.',
    declined: 'Your bank did not approve the payment. Try another card or contact your bank.',
    failed: 'We could not process the payment. Check your details and try again.',
    voided: 'Your payment was voided.',
    refunded: 'A refund has been recorded for this order. Contact support for details.',
  };
  return messages[state];
}

export function nextVerifiedState(current: State, incoming: State): State {
  if (current === 'refunded' || current === 'voided') return current;
  if (incoming === 'refunded' || incoming === 'voided') return incoming;
  if (current === 'settled') return current;
  if (current === 'captured' && incoming !== 'settled') return current;
  if (current === 'authorized' && ['pending','review'].includes(incoming)) return current;
  if (['declined','failed'].includes(current) && ['pending','review'].includes(incoming)) return current;
  return incoming;
}
