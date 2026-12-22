// Server start: check production settings and write the niche settings to the
// database (sellers and orders reference them). Nothing else is loaded into
// memory: every request reads the database, so restarts lose nothing.
import { checkEnv } from './lib/env';
import { allNiches } from './lib/niches';
import { store } from './lib/store';
import { submitAllOnNewRevision } from './lib/seo';

const onWorkers = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

if (process.env.NODE_ENV === 'production') {
  const { errors, warnings } = checkEnv();
  for (const w of warnings) console.warn(`[env] ${w}`);
  if (errors.length) {
    console.error(`[env] The server cannot start:\n- ${errors.join('\n- ')}`);
    // On a Node host, exit instead of serving errors: the host marks the deploy as failed and shows this log.
    // Cloudflare Workers can't exit; there the error stays in the logs and /api/health reports it.
    if (!onWorkers) process.exit(1);
  }
}

async function syncStore() {
  const s = store();
  try {
    await s.syncNiches(Object.values(allNiches()).map((c) => ({ id: c.id, status: c.status, config: c })));
    console.log(`[store] ${s.kind}: niche settings synced`);
    // After a new deploy, tell IndexNow (Bing → ChatGPT search, Copilot) about every public page, once.
    if (process.env.NODE_ENV === 'production') await submitAllOnNewRevision(Object.values(allNiches()));
  } catch (e) {
    // Keep serving: /api/health reports the database as unreachable, and the next start retries.
    console.error('[store] could not reach the database at start:', e);
  }
}

if (onWorkers) {
  // Cloudflare starts a server many times a day, during a visit: never make that visitor wait for this write
  // (when it stalled, every page took 15 s or more). waitUntil lets it finish after the page is sent.
  const work = syncStore();
  const cf = (globalThis as unknown as Record<symbol, { ctx?: { waitUntil(p: Promise<unknown>): void } } | undefined>)[Symbol.for('__cloudflare-context__')];
  cf?.ctx?.waitUntil(work);
} else await syncStore();
