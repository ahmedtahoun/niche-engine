import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';

const security = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
];

const config: NextConfig = {
  transpilePackages: ['@niche-engine/core'],
  outputFileTracingRoot: new URL('../..', import.meta.url).pathname,
  // Self-contained server bundle for the Docker image.
  output: 'standalone',
  poweredByHeader: false,
  // Title, description and canonical always inside <head>. By default Next.js sends them later in the page to all but a
  // short list of bots, and Googlebot and the AI search bots are not on it.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      { source: '/:path*', headers: security },
      ...['products', 'brands', 'sellers', 'fonts'].map((dir) => ({ source: `/${dir}/:path*`, headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }] })),
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
};

export default withSentryConfig(config, {
  org: 'where-to-spot-ph',
  project: 'cairo-roast',
  // Only print source-map upload logs in CI.
  silent: !process.env.CI,
  // Upload more source maps for readable stack traces (needs SENTRY_AUTH_TOKEN at build time).
  widenClientFileUpload: true,
  // Don't wrap server code with the full Node.js SDK (too big for the Worker); worker.ts covers the server.
  webpack: { treeshake: { removeDebugLogging: true }, autoInstrumentServerFunctions: false, autoInstrumentMiddleware: false, autoInstrumentAppDirectory: false },
});
