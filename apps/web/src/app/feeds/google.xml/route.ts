// /feeds/google.xml (Arabic) and /feeds/google.xml?lang=en (English): the products for Google Merchant Center.
import { headers } from 'next/headers';
import { catalog } from '@/lib/catalog';
import { googleFeed } from '@/lib/google-feed';
import { speak, voiceOf } from '@/lib/i18n';
import { allNiches } from '@/lib/niches';
import { nicheForHost } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const niches = allNiches();
  const cfg = niches[nicheForHost((await headers()).get('host'), Object.keys(niches))];
  const lang = new URL(req.url).searchParams.get('lang') === 'en' ? 'en' : 'ar';
  const xml = cfg && googleFeed(cfg, await catalog(), speak(lang, voiceOf(cfg)));
  if (!xml) return new Response('Not found', { status: 404 });
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' } });
}
