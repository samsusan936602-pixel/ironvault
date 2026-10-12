import 'server-only';
import type { Order } from './store';
type Transaction = { transId?: string; responseCode?: string; transactionStatus?: string; authAmount?: string; settleAmount?: string; order?: { invoiceNumber?: string }; refTransId?: string };
type Reply = { messages?: { resultCode?: string }; transactionResponse?: Transaction; transaction?: Transaction; transactions?: { transId: string; invoiceNumber?: string; settleAmount?: string }[] };

export async function gateway(requestName: string, body: Record<string, unknown>): Promise<Reply> {
  const name = process.env.AUTHORIZENET_API_LOGIN_ID;
  const transactionKey = process.env.AUTHORIZENET_TRANSACTION_KEY;
  if (!name || !transactionKey) throw new Error('Payment service unavailable.');
  const response = await fetch('https://api.authorize.net/xml/v1/request.api', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ [requestName]: { merchantAuthentication: { name, transactionKey }, ...body } }),
    signal: AbortSignal.timeout(18000), cache: 'no-store',
  });
  if (!response.ok) throw new Error('Payment service unavailable.');
  return JSON.parse((await response.text()).replace(/^\uFEFF/, '')) as Reply;
}
export function charge(order: Order, opaqueData: { dataDescriptor: string; dataValue: string }) {
  return gateway('createTransactionRequest', { refId: order.id, transactionRequest: {
    transactionType: 'authCaptureTransaction', amount: (order.total / 100).toFixed(2),
    payment: { opaqueData }, order: { invoiceNumber: order.id, description: 'Website order' },
    lineItems: { lineItem: order.items.map(item => ({ itemId: item.productId.slice(0, 31), name: item.name.slice(0, 31), quantity: item.quantity, unitPrice: item.price.toFixed(2) })) },
    tax: { amount: '0.00', name: 'Sales tax' }, shipping: { amount: (order.shipping / 100).toFixed(2), name: 'Shipping' },
    customer: { email: order.email }, billTo: order.billing, shipTo: order.delivery,
    transactionSettings: { setting: [{ settingName: 'duplicateWindow', settingValue: '120' }] },
  } });
}
export async function details(id: string) {
  if (!/^\d{1,30}$/.test(id) || /^0+$/.test(id)) throw new Error('Invalid transaction.');
  const result = await gateway('getTransactionDetailsRequest', { transId: id });
  if (result.messages?.resultCode !== 'Ok' || !result.transaction) throw new Error('Verification unavailable.');
  return result.transaction;
}
