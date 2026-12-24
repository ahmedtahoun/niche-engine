// Meta Conversions API: a card order's Purchase, sent when its payment arrives.
import { sendEvent } from './meta.ts';
import { purchaseEventId } from './meta-ids.ts';
import { speak, voiceOf } from './i18n.ts';
import { getNiche } from './niches.ts';
import type { Order } from './orders.ts';
import { siteUrl } from './site.ts';

export async function reportCardPurchase(o: Order) {
  const cfg = getNiche(o.niche);
  if (!cfg) return;
  await sendEvent(o.niche, cfg.brand.metaPixelId, {
    name: 'Purchase', eventId: purchaseEventId(o.id), orderId: o.id, value: o.quote.total, url: siteUrl(cfg, '/checkout'),
    productIds: o.items.map((i) => i.productId), numItems: o.items.reduce((a, i) => a + i.qty, 0),
    customer: { phone: o.customer.phone, firstName: o.customer.name, city: speak('en', voiceOf(cfg)).gov(o.customer.governorate) },
  });
}
