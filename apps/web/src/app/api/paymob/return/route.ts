// Where Paymob sends the customer after paying. The signed details are recorded here too (the notice to
// /api/paymob may come earlier or later; a payment counts once), then the customer lands on the order page.
import { after, NextResponse } from 'next/server';
import { deliver } from '@/bot/transport';
import { settleShipments } from '@/lib/fulfillment';
import { orderById, cardPaid } from '@/lib/orders';
import { orderOfRef, orderPage, readReturn, recordPayment } from '@/lib/paymob';
import { reportCardPurchase } from '@/lib/paymob-purchase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const t = readReturn(q);
  const id = orderOfRef(q.get('merchant_order_id') ?? '');
  try {
    if (t?.success && !t.pending) {
      const r = await recordPayment(t);
      after(async () => {
        await deliver(r.messages);
        if (r.completed && r.order) await Promise.all([settleShipments(), reportCardPurchase(r.order)]);
      });
    }
  } catch (e) {
    console.error('[paymob] return:', (e as Error).message); // the notice to /api/paymob records it
  }
  const o = id ? await orderById(id).catch(() => null) : null;
  if (!o) return NextResponse.redirect(new URL('/', req.url), 303);
  const result = cardPaid(o) >= o.quote.total ? 'ok' : t && !t.success && !t.pending ? 'failed' : 'check';
  return NextResponse.redirect(orderPage(o, result), 303);
}
