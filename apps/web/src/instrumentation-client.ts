// Sentry in the browser: catches errors visitors hit, with Session Replay (text and form fields masked).
import * as Sentry from '@sentry/nextjs';

const isProd = process.env.NODE_ENV === 'production';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: isProd ? 'production' : 'development',
  // No IP addresses or other personal data by default (customers type names, phones and addresses here).
  dataCollection: { userInfo: false },
  // Send events through the store's own address (/monitoring), so ad blockers don't drop them.
  // worker.ts forwards them to Sentry (serveTunnelIntegration).
  tunnel: '/monitoring',
  // Tracing: every request locally, 10% in production.
  tracesSampleRate: isProd ? 0.1 : 1.0,
  // Session Replay: 10% of visits, and every visit that hit an error. Text and inputs are masked by default.
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});

// Session Replay is the biggest script on the site: fetch it once the page has loaded and the browser is idle.
const addReplay = () => { void import('./sentry-replay').then((m) => Sentry.addIntegration(m.replayIntegration())).catch(() => {}); };
const whenIdle = () => ('requestIdleCallback' in window ? window.requestIdleCallback(addReplay, { timeout: 5000 }) : setTimeout(addReplay, 2000));
if (document.readyState === 'complete') whenIdle();
else window.addEventListener('load', whenIdle, { once: true });

// Instruments client-side navigations.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
