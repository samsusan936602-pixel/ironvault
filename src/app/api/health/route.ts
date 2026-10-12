import { db } from '@/lib/payments/store';
import { json } from '@/lib/payments/service';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { db().prepare('SELECT 1').get(); return json({ status: 'ok' }); }
  catch { return json({ status: 'unavailable' }, 503); }
}
