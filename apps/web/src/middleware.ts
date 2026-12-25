// Maps each domain to its store: cairoroast.com/p/x → /coffee/p/x internally.
// On a live store domain, another store's pages don't exist (sakinaeg.com/coffee → not found).
// On localhost, open /umrah or /coffee directly; "/" falls back to DEFAULT_NICHE.
// ?lang=en / ?lang=ar picks the language for that page (search engines index both)
// and remembers it in the "lang" cookie.
import { NextResponse, type NextRequest } from 'next/server';
import { canonicalOrigin, langFromQuery, parseDomains, routeFor } from './lib/routing';

const NICHE_IDS = (process.env.NICHE_IDS ?? 'umrah,coffee').split(',');
const DOMAINS = parseDomains(process.env.NICHE_DOMAINS);

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const home = canonicalOrigin({ host: req.headers.get('host') ?? '', proto: req.headers.get('x-forwarded-proto'), domains: DOMAINS });
  if (home) return NextResponse.redirect(new URL(`${pathname}${req.nextUrl.search}`, home), 308);
  const { view, save: lang } = langFromQuery(searchParams);
  const headers = new Headers(req.headers);
  if (view) headers.set('x-lang', view);
  const route = routeFor({ host: req.headers.get('host') ?? '', pathname, ids: NICHE_IDS, domains: DOMAINS, defaultNiche: process.env.DEFAULT_NICHE });
  let res: NextResponse;
  if (route.kind === 'redirect') {
    const url = req.nextUrl.clone();
    url.pathname = route.path;
    return NextResponse.redirect(url, 308);
  }
  if (route.kind === 'next') res = NextResponse.next({ request: { headers } });
  else {
    const url = req.nextUrl.clone();
    url.pathname = route.path;
    if (route.dropQuery) url.search = '';
    res = NextResponse.rewrite(url, { request: { headers } });
  }
  // Only opening a page saves the language: English pages link to ?lang=en, and their background fetches
  // must not switch a visitor who just pressed ع back to English.
  const dest = req.headers.get('sec-fetch-dest');
  if (lang && (!dest || dest === 'document')) res.cookies.set('lang', lang, { path: '/', maxAge: 31536000, sameSite: 'lax' });
  return res;
}

export const config = {
  matcher: ['/((?!_next|api|admin|dev|monitoring|favicon.ico|.*\\.).*)'],
};
