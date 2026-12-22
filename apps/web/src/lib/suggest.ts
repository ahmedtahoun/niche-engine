// One coffee to add when the cart is a little short of free delivery. Safe in the browser (no server code).
import type { CartLine } from './types.ts';

export interface Suggestable { slug: string; name: string; size: string; price: string; amount: number; family?: string; image?: string; color?: string; line: CartLine }

/**
 * The cheapest coffee not in the cart that reaches free delivery on its own, from the same taste as
 * the cart when there is one. Null when no single bag is enough: then there is nothing honest to promise.
 */
export function suggest(all: Suggestable[], cart: CartLine[], left: number): Suggestable | null {
  if (left <= 0) return null;
  const inCart = new Set(cart.flatMap((l) => (l.kind === 'item' ? [l.slug] : [])));
  const tastes = new Set(all.filter((x) => inCart.has(x.slug) && x.family).map((x) => x.family));
  const enough = all.filter((x) => !inCart.has(x.slug) && x.amount >= left).sort((a, b) => a.amount - b.amount);
  return enough.find((x) => x.family && tastes.has(x.family)) ?? enough[0] ?? null;
}
