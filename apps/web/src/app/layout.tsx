import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getLang } from '@/lib/lang';

/** The heading font (12 KB), fetched with the page so headings do not jump. Only this one: the text fonts are
 * larger and would delay the main photo on a slow connection. */
const HEADING_FONT = { ar: '/fonts/el-messiri-arabic-700.woff2', en: '/fonts/el-messiri-latin-700.woff2' };

export const metadata: Metadata = { title: 'niche-engine' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={lang === 'en' ? 'ltr' : 'rtl'}>
      <head>
        <link rel="preload" as="font" type="font/woff2" href={HEADING_FONT[lang]} crossOrigin="anonymous" />
        {/* Product photos come from Supabase Storage: open that connection early. */}
        {process.env.SUPABASE_URL ? <link rel="preconnect" href={new URL(process.env.SUPABASE_URL).origin} crossOrigin="" /> : null}
      </head>
      <body>{children}</body>
    </html>
  );
}
