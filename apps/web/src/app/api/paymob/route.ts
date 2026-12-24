// Paymob's payment notice (server to server), signed with the HMAC secret. The address is sent with every
// payment, so nothing has to be set in Paymob's dashboard. The same notice twice changes nothing.
import { NextResponse } from 'next/server';
import { deliver } from '@/bot/transport';
import { settleShipments } from '@/lib/fulfillment';
import { readWebhook, recordPayment } from '@/lib/paymob';
import { reportCardPurchase } from '@/lib/paymob-purchase';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const t = readWebhook(await req.json().catch(() => null), new URL(req.url).searchParams.get('hmac'));
  if (t === 'bad') return NextResponse.json({ ok: false }, { status: 401 });
  // A database error returns 500, so Paymob can send the notice again.
  if (t) {
    const r = await recordPayment(t);
    await deliver(r.messages);
    if (r.completed && r.order) await Promise.all([settleShipments(), reportCardPurchase(r.order)]);
  }
  return NextResponse.json({ ok: true });
}
