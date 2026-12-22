// Health check for uptime monitors and the hosting platform. Reveals no data,
// only whether parts are up and which build is running.
import { bostaEnabled } from '@/lib/bosta';
import { NextResponse } from 'next/server';
import { allNiches } from '@/lib/niches';
import { revision } from '@/lib/seo';
import { store } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const s = store();
  const dbUp = await s.ping();
  const missing = dbUp ? await s.missingMigrations() : [];
  return NextResponse.json({
    ok: dbUp,
    revision: revision()?.slice(0, 7) ?? 'dev',
    niches: Object.keys(allNiches()),
    database: s.kind === 'supabase' ? (dbUp ? 'supabase' : 'supabase_unreachable') : 'demo',
    migrations: missing.length ? `run in Supabase: ${missing.join(', ')}` : 'ok',
    telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    // Which stores create real Bosta shipments (the others use demo tracking numbers).
    bosta: Object.fromEntries(Object.keys(allNiches()).map((id) => [id, bostaEnabled(id)])),
  }, { status: dbUp ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
