import { json } from '@/lib/payments/service';
export const dynamic = 'force-dynamic';
export async function GET() {
  const apiLoginID = process.env.AUTHORIZENET_API_LOGIN_ID;
  const clientKey = process.env.AUTHORIZENET_PUBLIC_CLIENT_KEY;
  if (!apiLoginID || !clientKey || process.env.PAYMENTS_ENABLED !== 'true') return json({ error: 'Payment service is temporarily unavailable.' }, 503);
  return json({ apiLoginID, clientKey });
}
