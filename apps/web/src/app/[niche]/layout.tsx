import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Art';
import { LangProvider, LangSwitch, Txt } from '@/components/I18n';
import { waLink } from '@/lib/site';
import { HeaderNav, TabBar } from '@/components/TabBar';
import { CampaignTracker } from '@/components/Campaign';
import { MetaPixel } from '@/components/Pixel';
import { CartSync } from '@/components/CartView';
import { SiteTracker } from '@/components/SiteTracker';
import { pixelIdFor } from '@/lib/meta';
import { verificationFor } from '@/lib/seo';
import { speak, voiceOf } from '@/lib/i18n';
import { speaker } from '@/lib/lang';
import { getNiche } from '@/lib/niches';
import { currentCustomer } from '@/lib/current-customer';
import { walletOf } from '@/lib/wallet';
import { store } from '@/lib/store';

type P = { params: Promise<{ niche: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const cfg = getNiche((await params).niche);
  if (!cfg) return {};
  const name = (await speaker(cfg)).brand(cfg);
  const verification = verificationFor(cfg.id);
  return { title: { default: name, template: `%s · ${name}` }, ...(cfg.brand.icon ? { icons: { icon: cfg.brand.icon, apple: cfg.brand.icon } } : {}), ...(verification ? { verification } : {}) };
}

export default async function NicheLayout({ children, params }: P & { children: React.ReactNode }) {
  const cfg = getNiche((await params).niche);
  if (!cfg) notFound();
  const s = await speaker(cfg);
  const me = await currentCustomer();
  const balance = me ? (await walletOf(me.phone, cfg.id)).balance : 0;
  const style = { '--primary': cfg.brand.palette.primary, '--base': cfg.brand.palette.base, '--accent': cfg.brand.palette.accent } as React.CSSProperties;
  // Both languages for the header texts: the ع / EN button switches them without a server trip.
  const ar = speak('ar', voiceOf(cfg)), en = speak('en', voiceOf(cfg));
  const both = (f: (x: typeof ar) => string) => <Txt ar={f(ar)} en={f(en)} />;
  const whatsapp = cfg.brand.whatsapp ? waLink(cfg.brand.whatsapp, s.t('wa.hello', { brand: s.brand(cfg) })) : undefined;
  const pixel = pixelIdFor(cfg.id, cfg.brand.metaPixelId);
  return (
    <LangProvider lang={s.lang} voice={voiceOf(cfg)} base={s.base}>
      <div className={cfg.bags ? 'shell bags' : 'shell'} style={style}>
        <a className="skip" href="#content">{both((x) => x.t('skip'))}</a>
        {store().kind === 'memory' && <div className="demo" role="region" aria-label="Demo">{both((x) => x.t('demo'))}</div>}
        {cfg.freeShippingOverEgp ? <div className="ann" role="region" aria-label={s.t('ann.label')}>{both((x) => x.t('ann.freeShip', { x: x.egp(cfg.freeShippingOverEgp!) }))}</div> : null}
        <header className="head">
          <Link href={s.href()} className="logo" style={cfg.brand.logo ? { display: 'flex', alignItems: 'center', gap: 10 } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cfg.brand.logo && <img src={cfg.brand.logo} alt={s.t('alt.logo', { name: s.brand(cfg) })} width={30} height={36} style={{ flex: 'none' }} />}
            <span>{both((x) => x.brand(cfg))}<small>{cfg.brand.tagline ? <Txt ar={cfg.brand.tagline.ar} en={cfg.brand.tagline.en} /> : null}</small></span>
          </Link>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {balance > 0 && <Link href={s.href(`/account`)} className="chip" style={{ borderColor: 'var(--accent)' }} aria-label={s.t('wallet')}>{s.egp(balance)}</Link>}
            <LangSwitch />
            <Link href={s.href(`/search`)} className="iconbtn" aria-label={s.t('nav.search')}>{Icon.search}</Link>
            {whatsapp && <a className="iconbtn wa only-wide-grid" href={whatsapp} rel="noopener" target="_blank" aria-label={s.t('wa.button')} title={s.t('wa.button')}>{Icon.whatsapp}</a>}
            <HeaderNav niche={cfg.id} />
          </div>
        </header>
        <span id="content" tabIndex={-1} />
        {children}
        <TabBar niche={cfg.id} whatsapp={whatsapp} />
        <CampaignTracker />
        <CartSync niche={cfg.id} />
        <SiteTracker niche={cfg.id} />
        {pixel && <MetaPixel id={pixel} />}
      </div>
    </LangProvider>
  );
}
