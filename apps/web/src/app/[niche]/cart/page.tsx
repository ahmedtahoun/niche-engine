import { notFound } from 'next/navigation';
import { CartView } from '@/components/CartView';
import { store } from '@/lib/store';
import { speaker } from '@/lib/lang';
import { getNiche } from '@/lib/niches';
import { fromSize } from '@/components/Arch';
import { catalog, choicesFor, isSoldOut, priceRange } from '@/lib/catalog';
import { readAgain } from '@/lib/followups';
import { getOrder } from '@/lib/orders';
import type { Suggestable } from '@/lib/suggest';

export async function generateMetadata() { return { title: (await speaker()).t('nav.cart') }; }

export default async function CartPage({ params, searchParams }: { params: Promise<{ niche: string }>; searchParams: Promise<{ promo?: string; d?: string; again?: string }> }) {
  const cfg = getNiche((await params).niche);
  if (!cfg) notFound();
  const sp = await searchParams;
  const promo = (sp.promo ?? '').slice(0, 30);
  // "Back to your cart" link from a WhatsApp reminder: refills that cart (only slugs, sizes, quantities).
  const draft = sp.d ? await store().draftByToken(sp.d.slice(0, 40)).catch(() => null) : null;
  // "Same again" link from a reorder message: refills that order's coffees, nothing about the customer.
  const againId = sp.again ? readAgain(sp.again) : null;
  const again = againId ? await getOrder(cfg.id, againId).catch(() => null) : null;
  const restore = again ? again.cart : draft && draft.niche === cfg.id && draft.status !== 'ordered' ? draft.cart : undefined;
  const s = await speaker(cfg);
  const coffees: Suggestable[] = !cfg.freeShippingOverEgp ? [] : (await catalog()).productsOf(cfg.id).flatMap((p) => {
    const amount = priceRange(p).min;
    const v = p.variants.find((x) => x.stock > 0 && (x.price ?? p.price) === amount);
    const choices = choicesFor(cfg, p);
    // Only what one tap can add: in stock, and nothing left to choose.
    if (isSoldOut(p) || !v || choices.some((c) => c.values.length !== 1)) return [];
    const { size, price } = fromSize(cfg, p, s);
    return [{ slug: p.slug, name: s.product(p), size, price, amount, family: p.profile?.family, image: p.images?.[0], color: p.color, line: { kind: 'item' as const, slug: p.slug, variant: v.label, qty: 1, ...(choices.length ? { choice: Object.fromEntries(choices.map((c) => [c.id, c.values[0].id])) } : {}) } }];
  });
  return (
    <main className="page narrow">
      <h1 className="title">{s.t('nav.cart')}</h1>
      <CartView niche={cfg.id} depositAbove={cfg.risk.depositAboveEgp} deposit={cfg.risk.depositEgp} cashback={cfg.wallet.cashback} freeOver={cfg.freeShippingOverEgp} freeHint={cfg.freeShippingHint} initialPromo={promo} restore={restore} coffees={coffees} />
    </main>
  );
}
