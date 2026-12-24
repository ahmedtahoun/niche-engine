'use client';
import Link from 'next/link';
import { InstapayBox } from './InstapayBox';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { placeOrder, type CheckoutForm as Form } from '@/app/actions';
import { sendDraft, sendMetaEvent } from './background';
import { newEventId, purchaseEventId } from '@/lib/meta-ids';
import type { Quote } from '@/lib/types';
import { savedCampaign } from './Campaign';
import { track } from './Pixel';
import { trackSite } from './SiteTracker';

const pixelData = (q: Quote) => ({ content_ids: [...new Set(q.items.map((i) => i.productId))], content_type: 'product_group' as const, value: q.total, num_items: q.items.reduce((a, i) => a + i.qty, 0) });
import { AreaPicker } from './AreaPicker';
import { writeCart } from './cart-store';
import { Summary, useQuote } from './CartView';
import { useSpeak } from './I18n';

export interface Me { name: string; phone: string; governorate: string; area: string; address: string; landmark: string }

export interface WalletView { balance: number; nextExpiry: { amount: number; at: string } | null }

export function CheckoutForm({ instapay, card, ways, tester, niche, governorates, initialPromo, openBeforePay, depositAbove, deposit, eta, me, wallet, returnsHref, privacyHref }: {
  /** Where InstaPay transfers go. */ instapay?: { to: string; name?: string; bank?: { ar: string; en?: string } }; /** Card payment is on (Paymob keys are set). */ card: boolean; /** What Paymob's page offers. */ ways?: 'card' | 'wallet' | 'both'; tester: boolean; niche: string; governorates: string[]; initialPromo: string; openBeforePay: boolean; depositAbove: number; deposit: number; eta: Record<string, string>; me: Me | null; /** Coffee store: link to /returns, with the coffee rules shown above the order button. */ returnsHref?: string; /** Link to the store's privacy policy, after the data note. */ privacyHref?: string; wallet: WalletView | null;
}) {
  const router = useRouter();
  const s = useSpeak();
  const { t, egp, gov, date } = s;
  const [form, setForm] = useState<Form>({ phone: me?.phone ?? '', name: me?.name ?? '', governorate: me?.governorate || governorates[0], area: me?.area ?? '', address: me?.address ?? '', landmark: me?.landmark ?? '', payment: 'cod', promoCode: initialPromo, password: '', useWallet: Boolean(wallet && wallet.balance > 0) });
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The optional password stays behind a link; it opens by itself if the server asks for it (e.g. the phone has an account).
  const [showPw, setShowPw] = useState(false);
  useEffect(() => { if (errors.password) setShowPw(true); }, [errors.password]);
  const [pending, start] = useTransition();
  const { lines, ready, q } = useQuote(niche, form.promoCode, form.useWallet);
  // The governorate picked on a product page ("arrives … to") is the starting choice here, and the other way round.
  useEffect(() => {
    try { const g = localStorage.getItem('ne_gov'); if (!me?.governorate && g && governorates.includes(g)) setForm((f) => ({ ...f, governorate: g })); } catch { /* storage blocked */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { try { localStorage.setItem('ne_gov', form.governorate); } catch { /* storage blocked */ } }, [form.governorate]);
  // Meta Pixel: one InitiateCheckout per visit to this page, once the cart is priced.
  const started = useRef(false);
  useEffect(() => {
    if (!q || started.current || !q.items.length) return;
    started.current = true;
    // Value before shipping (goods after discounts), as Meta reads checkout value.
    const eid = newEventId('ic');
    track('InitiateCheckout', { ...pixelData(q), value: q.subtotal - q.bundleDiscount - q.promoDiscount }, eid);
    sendMetaEvent(niche, 'InitiateCheckout', eid, lines, form.promoCode);
    trackSite('checkout');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  // Abandoned-checkout draft: saved about a second after a valid phone is typed (and on later changes),
  // so the team can send one WhatsApp reminder if the order is never placed.
  const draftKey = JSON.stringify([form.phone, form.name, form.governorate, form.promoCode, lines]);
  useEffect(() => {
    const digits = form.phone.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, '');
    if (!lines.length || !/^(20|0020)?0?1[0125]\d{8}$/.test(digits)) return;
    const id = setTimeout(() => sendDraft(niche, lines, { phone: form.phone, name: form.name, governorate: form.governorate, promo: form.promoCode }), 1200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  if (ready && !lines.length) return <div className="box" style={{ textAlign: 'center' }}><h1 className="h4" style={{ margin: 0 }}>{t('cartEmpty')}</h1><Link className="btn primary" href={s.href()}>{t('startShopping')}</Link></div>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await placeOrder(niche, lines, { ...form, utm: savedCampaign(), ...(tester ? { tester } : {}) });
      if (r.ok) {
        // Same event id as the server's Conversions API event, so Meta counts it once.
        // A card order counts when it's paid (order page).
        if (q && !r.card) track('Purchase', pixelData(q), purchaseEventId(r.id));
        writeCart(niche, []);
        if (r.payUrl) { window.location.assign(r.payUrl); return; }
        router.push(s.href(`/order/${r.id}${r.card ? '?pay=retry' : ''}`));
      } else setErrors(r.errors as Record<string, string>);
    });
  };
  const err = (k: string) => errors[k] && <span className="ferr" id={`${k}-err`}>{errors[k]}</span>;
  const inv = (k: string) => ({ 'aria-invalid': Boolean(errors[k]), 'aria-describedby': errors[k] ? `${k}-err` : undefined });

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 14 }} noValidate>
      <div><h1 className="title">{t('co.title')}</h1><p className="muted" style={{ margin: '4px 0 0' }}>{me ? t('co.hello', { name: me.name.split(' ')[0] }) : t('co.new')}</p></div>
      <label className="field">{t('phone')}<input value={form.phone} onChange={set('phone')} readOnly={Boolean(me)} inputMode="tel" autoComplete="tel" dir="ltr" style={{ textAlign: 'start' }} placeholder="01xxxxxxxxx" {...inv('phone')} />{err('phone')}{!me && <span className="muted small">{t('co.waNote')}</span>}</label>
      <label className="field">{t('name')}<input value={form.name} onChange={set('name')} autoComplete="name" {...inv('name')} />{err('name')}</label>
      <div className="two">
        <label className="field">{t('governorate')}<select value={form.governorate} onChange={set('governorate')}>{governorates.map((g) => <option key={g} value={g}>{gov(g)}</option>)}</select></label>
        <div>
          <AreaPicker governorate={form.governorate} value={{ area: form.area, districtId: form.districtId }} onChange={(v) => setForm((f) => ({ ...f, area: v.area, districtId: v.districtId }))}
            label={t('area')} placeholder={t('area.ph')} noneText={t('area.none')} en={s.en} invalid={Boolean(errors.area)} describedBy={errors.area ? 'area-err' : undefined} />
          {err('area')}
        </div>
      </div>
      <label className="field">{t('street')}<input value={form.address} onChange={set('address')} autoComplete="street-address" {...inv('address')} />{err('address')}</label>
      <label className="field">{t('landmark')}<input value={form.landmark} onChange={set('landmark')} placeholder={t('landmarkPh')} /></label>
      {!me && !showPw && (
        <button type="button" className="linkish small" onClick={() => setShowPw(true)}>{t('co.pwLink')}</button>
      )}
      {!me && showPw && (
        <label className="field">{t('passwordOptional')}
          <input type="password" value={form.password} onChange={set('password')} autoComplete="current-password" {...inv('password')} />
          <span className="muted small">{t('co.pwHelp')}</span>
          {err('password')}
        </label>
      )}
      <div className="note info">{t('co.eta', { day: date(eta[form.governorate], true) })}</div>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 8 }}>
        <legend className="h4">{t('payment')}</legend>
        <label className="radio"><input type="radio" name="pay" checked={form.payment === 'cod'} onChange={() => setForm({ ...form, payment: 'cod' })} /><div><b>{t('cod')}</b><span className="muted">{openBeforePay ? t(returnsHref ? 'ret.codOpen' : 'codOpen') : t('codPlain')}</span></div></label>
        {card && <label className="radio"><input type="radio" name="pay" checked={form.payment === 'card'} onChange={() => setForm({ ...form, payment: 'card' })} /><div><b>{t(ways === 'both' ? 'card.both' : ways === 'wallet' ? 'card.wallet' : 'card')}</b><span className="muted">{t('card.text')}</span></div></label>}
        <label className="radio"><input type="radio" name="pay" checked={form.payment === 'instapay'} onChange={() => setForm({ ...form, payment: 'instapay' })} /><div><b>{t(instapay?.bank ? 'instapayBank' : 'instapay')}</b><span className="muted">{t(instapay?.bank ? 'instapayBankText' : 'instapayText')}</span></div></label>
        {form.payment === 'instapay' && instapay && q && <InstapayBox to={instapay.to} name={instapay.name} bank={instapay.bank} amount={Math.round(q.total)} />}
        {err('payment')}
      </fieldset>
      {q?.depositRequired && form.payment === 'cod' && <div className="note warn">{t('co.deposit', { above: egp(depositAbove), x: egp(deposit) })}</div>}
      {wallet && wallet.balance > 0 && (
        <label className="radio" style={{ alignItems: 'center' }}>
          <input type="checkbox" checked={form.useWallet} onChange={(e) => setForm({ ...form, useWallet: e.target.checked })} />
          <div><b>{t('useWallet', { x: egp(wallet.balance) })}</b><span className="muted">{wallet.nextExpiry ? t('walletExpires', { x: egp(wallet.nextExpiry.amount), day: date(wallet.nextExpiry.at) }) : ''}{t('walletNoShip')}</span></div>
        </label>
      )}
      {q?.problems.includes('promo_unknown') && <div className="note bad">{t('promoUnknown')}</div>}
      {q?.promoRejected === 'first_order_only' && <div className="note warn">{t('promoFirst')}</div>}
      {q?.promoRejected === 'bundles_excluded' && <div className="note warn">{t('promoNoBundles')}</div>}
      {q && q.promoDiscount > 0 && <div className="note ok">{t('promoOk', { x: egp(q.promoDiscount) })}</div>}
      {q && <Summary q={q} />}
      {err('cart')}
      {(returnsHref || privacyHref) && (
        <p className="muted small" style={{ margin: 0, textAlign: 'center' }}>
          {returnsHref && <a href={returnsHref} target="_blank" style={{ textDecoration: 'underline' }}>{t('ret.read')}</a>}
          {returnsHref && privacyHref && ' · '}
          {privacyHref && <a href={privacyHref} target="_blank" style={{ textDecoration: 'underline' }}>{t('ft.privacyFull')}</a>}
        </p>
      )}
      <button className="btn primary block" type="submit" disabled={pending || !q}>{pending ? t('placing') : t(form.payment === 'card' ? 'card.go' : 'placeOrder', { x: q ? egp(q.total) : '' })}</button>
    </form>
  );
}
