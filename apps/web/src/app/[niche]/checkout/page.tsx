import { notFound } from 'next/navigation';
import { CheckoutForm } from '@/components/CheckoutForm';
import { etaDate, GOVERNORATES } from '@/lib/eta';
import { speaker } from '@/lib/lang';
import { getNiche } from '@/lib/niches';
import { hasPolicyPages } from '@/lib/policies';
import { currentCustomer } from '@/lib/current-customer';
import { cardAvailable, payWays } from '@/lib/paymob';
import { walletOf } from '@/lib/wallet';

export async function generateMetadata() { return { title: (await speaker()).t('co.title') }; }

export default async function CheckoutPage({ params, searchParams }: { params: Promise<{ niche: string }>; searchParams: Promise<{ promo?: string; paytest?: string }> }) {
  const cfg = getNiche((await params).niche);
  if (!cfg) notFound();
  const tester = (await searchParams).paytest === '1';
  const promo = ((await searchParams).promo ?? '').slice(0, 30);
  const eta = Object.fromEntries(GOVERNORATES.map((g) => [g, etaDate(g).toISOString()]));
  const a = await currentCustomer();
  const w = a ? await walletOf(a.phone, cfg.id) : null;
  const me = a ? { name: a.name, phone: a.phone, governorate: a.governorate, area: a.area, address: a.address, landmark: a.landmark } : null;
  return (
    <main className="page narrow">
      <CheckoutForm niche={cfg.id} instapay={cfg.brand.instapay} card={cardAvailable(tester)} ways={payWays()} tester={tester} governorates={GOVERNORATES} initialPromo={promo} openBeforePay={cfg.risk.openBeforePay} depositAbove={cfg.risk.depositAboveEgp} deposit={cfg.risk.depositEgp} eta={eta} me={me} wallet={w ? { balance: w.balance, nextExpiry: w.nextExpiry } : null} returnsHref={cfg.returnsPolicy === 'coffee' ? (await speaker(cfg)).href('/returns') : undefined} privacyHref={hasPolicyPages(cfg) ? (await speaker(cfg)).href('/privacy') : undefined} />
    </main>
  );
}
