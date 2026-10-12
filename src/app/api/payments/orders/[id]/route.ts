import { json, ownedOrder, publicOrder, reconcile } from '@/lib/payments/service';
import { readOrder } from '@/lib/payments/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const order = ownedOrder(request, (await params).id);
    if (!order) return json({ error: 'Order not found.' }, 404);
    if (order.transactionId && Date.now() - (order.lastChecked ?? 0) > 10000) {
      try { return json({ order: publicOrder(await reconcile(order)) }); } catch { return json({order:publicOrder(readOrder(order.id)??order), verificationUnavailable:true}); }
    }
    return json({ order: publicOrder(order) });
  } catch { return json({ error: 'Order status is temporarily unavailable.' }, 503); }
}
