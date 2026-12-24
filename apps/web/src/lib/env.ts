// Production settings check, run once at server start. Missing required values
// stop the server with a clear list instead of failing later in front of a customer.

export interface EnvReport { errors: string[]; warnings: string[] }

export function checkEnv(env: Record<string, string | undefined> = process.env): EnvReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const has = (k: string) => Boolean(env[k]?.trim());

  if (!has('SESSION_SECRET') || env.SESSION_SECRET!.length < 32) errors.push('SESSION_SECRET: set a random string of 32+ characters (signs customer logins)');
  if (!has('ADMIN_PASSWORD') || env.ADMIN_PASSWORD!.length < 12) errors.push('ADMIN_PASSWORD: set a password of 12+ characters for /admin');
  if (!has('SUPABASE_URL') || !has('SUPABASE_SERVICE_ROLE_KEY')) {
    if (env.ALLOW_DEMO_DATA === '1') warnings.push('Running on DEMO DATA in production (ALLOW_DEMO_DATA=1). Nothing is saved.');
    else errors.push('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY: required, or set ALLOW_DEMO_DATA=1 for a demo-only deployment');
  }
  if (!has('NICHE_DOMAINS')) warnings.push('NICHE_DOMAINS is empty: every domain shows the default niche');

  if (has('TELEGRAM_BOT_TOKEN') !== has('TELEGRAM_WEBHOOK_SECRET')) errors.push('TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET must be set together');
  if (!has('TELEGRAM_BOT_TOKEN')) warnings.push('Telegram not configured: sellers will not receive orders');
  const bostaKeys = Object.keys(env).filter((k) => /^BOSTA_API_KEY(_[A-Z0-9]+)?$/.test(k) && has(k));
  if (bostaKeys.length && (!has('BOSTA_WEBHOOK_SECRET') || env.BOSTA_WEBHOOK_SECRET!.length < 20)) errors.push('BOSTA_WEBHOOK_SECRET: set a random string of 20+ characters with a Bosta API key, so delivery updates are accepted');
  if (!bostaKeys.length) warnings.push('Bosta not configured: waybills use DEMO tracking numbers');
  if (process.env.TELEGRAM_BOT_TOKEN && !process.env.ADMIN_TELEGRAM_CHAT_IDS) warnings.push('ADMIN_TELEGRAM_CHAT_IDS not set: no team alerts on Telegram (send /myid to the bot to get your number)');
  const paymob = ['PAYMOB_SECRET_KEY', 'PAYMOB_PUBLIC_KEY', 'PAYMOB_HMAC_SECRET', 'PAYMOB_CARD_INTEGRATION_ID'];
  if (paymob.some(has) && !paymob.every(has)) warnings.push(`Card payments are off: missing ${paymob.filter((k) => !has(k)).join(', ')}`);
  else if (has('PAYMOB_SECRET_KEY') && /_test_/.test(env.PAYMOB_SECRET_KEY!)) warnings.push('Paymob TEST keys: customers do not see card payment yet');
  if (!has('META_CAPI_TOKEN') && !has('META_CAPI_TOKENS')) warnings.push('META_CAPI_TOKEN not set: Meta gets events from the browser only (ad blockers hide some)');
  if (has('META_TEST_EVENT_CODE')) warnings.push('META_TEST_EVENT_CODE is set: purchases go to Test events, remove it for real traffic');
  return { errors, warnings };
}
