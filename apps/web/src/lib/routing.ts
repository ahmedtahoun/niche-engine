// Which store a request belongs to (used by the middleware; plain logic, easy to test).
// - A live store domain serves its own store at the root: cairoroast.com/p/x → /coffee/p/x.
// - Another store's path on a live domain doesn't exist: sakinaeg.com/coffee → not found.
// - On a live domain, its own store id in the path is redirected away for good:
//   cairoroast.com/coffee/p/x → cairoroast.com/p/x (one address per page for search engines).
// - On localhost, paths that start with a store id pass through.

export type Route = { kind: 'next' } | { kind: 'rewrite'; path: string; dropQuery?: boolean } | { kind: 'redirect'; path: string };

export function routeFor(o: { host: string; pathname: string; ids: string[]; domains: Record<string, string>; defaultNiche?: string }): Route {
  const first = o.pathname.split('/')[1] ?? '';
  const own = o.domains[o.host.split(':')[0]];
  if (own && o.ids.includes(first) && first !== own) return { kind: 'rewrite', path: `/${own}/not-found`, dropQuery: true };
  if (own && first === own) return { kind: 'redirect', path: o.pathname.slice(own.length + 1) || '/' };
  if (o.ids.includes(first)) return { kind: 'next' };
  const niche = own ?? o.defaultNiche ?? o.ids[0];
  return { kind: 'rewrite', path: `/${niche}${o.pathname === '/' ? '' : o.pathname}` };
}

/**
 * One address per store: www.cairoroast.com and http:// go to https://cairoroast.com for good.
 * Only for live store domains (never localhost or preview addresses). Returns the new origin, or null.
 */
export function canonicalOrigin(o: { host: string; proto: string | null; domains: Record<string, string> }): string | null {
  const host = o.host.split(':')[0];
  const own = o.domains[host];
  if (!own) return null;
  const bare = host.replace(/^www\./, '');
  const target = o.domains[bare] === own ? bare : host;
  return target !== host || o.proto === 'http' ? `https://${target}` : null;
}

export const parseDomains = (raw: string | undefined): Record<string, string> =>
  Object.fromEntries((raw ?? '').split(',').filter(Boolean).map((pair) => pair.split('=') as [string, string]));

/**
 * Language asked for in the address. ?lang= shows it and remembers it (shared links, search
 * engines); ?hl= only shows it: the ع / EN button uses it and saves the choice itself, so its
 * background prefetch of the other language never switches the visitor's language.
 */
export function langFromQuery(q: URLSearchParams): { view: 'ar' | 'en' | null; save: 'ar' | 'en' | null } {
  const ok = (x: string | null) => (x === 'en' || x === 'ar' ? x : null);
  const save = ok(q.get('lang'));
  return { view: save ?? ok(q.get('hl')), save };
}
