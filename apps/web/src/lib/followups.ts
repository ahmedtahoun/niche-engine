// Follow-ups after a delivery (admin → Follow-ups). Two messages a person sends from WhatsApp Business:
//  - "did you like it?" with the store's discount code, a few days after delivery, once per order
//  - "running low?" when the bag should be nearly finished, once per order, with a link that refills the cart
// Only customers whose latest order was delivered; never one who refused a delivery or has a newer order.
// What was sent is remembered in the small settings table (site_kv), so no migration is needed.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NicheConfig } from '@niche-engine/core';
import { orderAlerts, orderChats } from '../bot/alerts.ts';
import { deliver } from '../bot/transport.ts';
import { inReplyHours } from './abandoned.ts';
import { catalog } from './catalog.ts';
import { allNiches } from './niches.ts';
import type { Order } from './orders.ts';
import { customerKey } from './session.ts';
import { siteUrl, waLink } from './site.ts';
import { store } from './store/index.ts';
import { cairoDay } from './traffic.ts';
import type { Product } from './types.ts';
import { gramsOf } from './weights.ts';

const DAY = 864e5;
const REVIEW_FROM = 3, REVIEW_TO = 21; // days after delivery
const EARLY = 2; // message this many days before the coffee runs out
const MIN_DAYS = 10, MAX_DAYS = 60;
const LATE = 21; // after this many days past due, leave them alone
/** Orders older than this can't be due any more. */
export const LOOK_BACK_DAYS = 100;

export type FollowUpKind = 'reorder' | 'review';
export interface FollowUp { kind: FollowUpKind; order: Order; /** Days since delivery. */ days: number }
/** Order id → day the message was sent. */
export type Sent = Record<FollowUpKind, Record<string, string>>;

/** Days after delivery when the coffee in this order is nearly finished; null when its weight is unknown. */
export function reorderDay(o: Pick<Order, 'items'>, gramsPerDay: number): number | null {
  const grams = o.items.reduce((n, i) => n + (gramsOf(i.variant) ?? 0) * i.qty, 0);
  return grams ? Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(grams / gramsPerDay) - EARLY)) : null;
}

/** Who to message now, longest wait first. An order is due for one of the two at a time: reorder wins. */
export function followUps(orders: Order[], products: Product[], sent: Sent, cfg: NicheConfig, now = Date.now()): FollowUp[] {
  if (!cfg.reorder) return [];
  const reviewed = new Set(products.flatMap((p) => p.reviews.map((r) => r.orderId)));
  const by = new Map<string, Order[]>();
  for (const o of orders) if (o.niche === cfg.id) by.set(o.customer.phone, [...(by.get(o.customer.phone) ?? []), o]);
  const out: FollowUp[] = [];
  for (const list of by.values()) {
    if (list.some((o) => o.status === 'refused')) continue;
    const order = list.filter((o) => o.status !== 'cancelled').sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (order?.status !== 'delivered' || !order.deliveredAt) continue;
    const days = Math.floor((now - Date.parse(order.deliveredAt)) / DAY);
    const at = reorderDay(order, cfg.reorder.gramsPerDay);
    if (at !== null && days >= at) {
      if (days <= at + LATE && !sent.reorder[order.id]) out.push({ kind: 'reorder', order, days });
    } else if (days >= REVIEW_FROM && days <= REVIEW_TO && !sent.review[order.id] && !reviewed.has(order.id)) out.push({ kind: 'review', order, days });
  }
  return out.sort((a, b) => b.days - a.days);
}

const sentKey = (niche: string) => `followups:${niche}`;
export async function sentOf(niche: string): Promise<Sent> {
  const raw = await store().getKv(sentKey(niche));
  try { const x = JSON.parse(raw ?? '{}') as Partial<Sent>; return { reorder: x.reorder ?? {}, review: x.review ?? {} }; } catch { return { reorder: {}, review: {} }; }
}

/** Remembers that a message was sent (or skipped); forgets entries too old to matter. */
export async function markSent(niche: string, kind: FollowUpKind, orderId: number, now = new Date()) {
  const sent = await sentOf(niche);
  sent[kind][orderId] = now.toISOString().slice(0, 10);
  const oldest = new Date(now.getTime() - 2 * LOOK_BACK_DAYS * DAY).toISOString().slice(0, 10);
  for (const k of ['reorder', 'review'] as const) sent[k] = Object.fromEntries(Object.entries(sent[k]).filter(([, day]) => day >= oldest));
  await store().setKv(sentKey(niche), JSON.stringify(sent));
}

/** Everyone to message now in one store. */
export async function dueFollowUps(cfg: NicheConfig, now = Date.now()): Promise<FollowUp[]> {
  if (!cfg.reorder) return [];
  const [orders, cat, sent, blocked, stop] = await Promise.all([
    store().listOrders({ niche: cfg.id, since: new Date(now - LOOK_BACK_DAYS * DAY).toISOString(), limit: 5000 }), catalog(), sentOf(cfg.id), store().blockedPhones(), stopped(cfg.id),
  ]);
  const no = new Set(blocked.map((b) => b.phone));
  return followUps(orders.filter((o) => !no.has(o.customer.phone) && !stop.has(customerKey(o.customer.phone))), cat.products, sent, cfg, now);
}

// ---------- the "order again" link ----------
const mac = (id: number) => createHmac('sha256', process.env.SESSION_SECRET || 'dev-only-secret').update(`again.${id}`).digest('base64url').slice(0, 24);
/** Signed, so order numbers can't be guessed; the page it opens reads only the coffees, never the customer. */
export const againToken = (id: number) => `${id}-${mac(id)}`;
export function readAgain(token: string): number | null {
  const m = token.match(/^(\d{1,12})-([\w-]{24})$/);
  if (!m) return null;
  return timingSafeEqual(Buffer.from(mac(Number(m[1]))), Buffer.from(m[2])) ? Number(m[1]) : null;
}

// ---------- messages ----------
/** The coffees in an order: "Amber Blend, Chrome Blend". */
function coffees(o: Order, products: Product[], lang: 'ar' | 'en') {
  const names = [...new Map(o.items.map((i) => [i.productId, i])).values()].map((i) => { const p = products.find((x) => x.id === i.productId); return (lang === 'en' && p?.en?.name) || p?.nameAr || i.name.split(' — ')[0]; });
  return names.length > 2 ? null : names.join(lang === 'en' ? ' and ' : ' و');
}

/** The discount the messages offer: the store's own live code, never one that has conditions the message doesn't say. */
function offerOf(cfg: NicheConfig) {
  const p = cfg.promos.find((x) => x.code === cfg.reorder?.offerCode);
  return p && p.kind === 'percent' && !p.firstOrderOnly && !p.minOrderEgp ? { code: p.code, pct: Math.round(p.value * 100), bagsOnly: Boolean(p.excludeBundles) } : null;
}

export function followUpText(f: Pick<FollowUp, 'kind' | 'order'>, cfg: NicheConfig, products: Product[], lang: 'ar' | 'en' = 'ar') {
  const first = f.order.customer.name.trim().split(/\s+/)[0] ?? '';
  const names = coffees(f.order, products, lang);
  const en = lang === 'en', offer = offerOf(cfg);
  const hello = en ? `Hi${first ? ` ${first}` : ''}, this is ${cfg.brand.nameEn} ☕` : `أهلاً${first ? ` ${first}` : ''}، معاك ${cfg.brand.nameAr} ☕`;
  if (f.kind === 'review') return [
    hello,
    en ? `How did you like ${names ?? 'the coffee'}?` : `${names ?? 'القهوة'} طلعت على ذوقك؟`,
    offer
      ? en ? `For your next order, ${offer.pct}% off${offer.bagsOnly ? ' any bag' : ''} with the code ${offer.code}:` : `ولطلبك الجاي، خصم ${offer.pct}%${offer.bagsOnly ? ' على أي كيس' : ''} بكود ${offer.code}:`
      : en ? 'All our coffees are here:' : 'وكل قهواتنا هنا:',
    siteUrl(cfg, '/', lang),
  ].join('\n');
  // A box alone gets no discount from a code that leaves boxes out: don't promise it.
  const off = offer && (!offer.bagsOnly || f.order.cart.some((l) => l.kind === 'item')) ? offer : null;
  return [
    hello,
    en ? `Your ${names ?? 'coffee'} may be running low.` : `يمكن ${names ?? 'القهوة'} قربت تخلص عندك.`,
    off
      ? en ? `Your last order is ready in the cart, with ${off.pct}% off${off.bagsOnly ? ' the bags' : ''} using the code ${off.code}:` : `نفس طلبك جاهز في السلة، ومع كود ${off.code} خصم ${off.pct}%${off.bagsOnly ? ' على الأكياس' : ''}:`
      : en ? 'Your last order is ready in the cart:' : 'نفس طلبك جاهز في السلة:',
    siteUrl(cfg, `/cart?again=${againToken(f.order.id)}`, lang),
    en ? "Prefer no reminders? Tell us and we'll stop." : 'لو التذكير مش مناسب، قولنا وهنوقفه.',
  ].join('\n');
}
export const followUpLink = (f: Pick<FollowUp, 'kind' | 'order'>, cfg: NicheConfig, products: Product[], lang: 'ar' | 'en' = 'ar') => waLink(f.order.customer.phone, followUpText(f, cfg, products, lang));

// ---------- "stop reminders" ----------
const stopKey = (niche: string) => `followups-stop:${niche}`;
export async function stopped(niche: string): Promise<Set<string>> {
  try { return new Set(JSON.parse((await store().getKv(stopKey(niche))) ?? '[]') as string[]); } catch { return new Set(); }
}
export async function stopReminders(niche: string, customer: string) {
  await store().setKv(stopKey(niche), JSON.stringify([...(await stopped(niche)).add(customer)]));
}

let lastLook = 0;
/** One Telegram message a day, in reply hours, when there is someone to message. Looks at most every 5 minutes per server process. */
export async function dailyFollowUps(now = new Date()) {
  if (!inReplyHours(now) || now.getTime() - lastLook < 5 * 60_000) return;
  lastLook = now.getTime();
  for (const cfg of Object.values(allNiches())) {
    if (!cfg.reorder || !orderChats(cfg.id).length) continue;
    const key = `followups-day:${cfg.id}`, today = cairoDay(now);
    if ((await store().getKv(key)) === today) continue;
    await store().setKv(key, today);
    const due = await dueFollowUps(cfg, now.getTime());
    if (!due.length) continue;
    const n = (k: FollowUpKind) => due.filter((f) => f.kind === k).length;
    const text = [`☕ متابعة العملاء · ${cfg.brand.nameAr}`, ...(n('reorder') ? [`• ${n('reorder')} قهوتهم قربت تخلص`] : []), ...(n('review') ? [`• ${n('review')} استلموا ولسه مقالوش رأيهم`] : []), 'الرسايل جاهزة في الأدمن، وكل عميل رسالة واحدة بس.'].join('\n');
    const url = cfg.brand.domain ? `https://${cfg.brand.domain}/admin/followups` : null;
    await deliver(orderAlerts(cfg.id, [text]).map((o) => ({ ...o, ...(url ? { buttons: [[{ text: 'افتح المتابعة', data: '', url }]] } : {}) })));
  }
}
