'use client';
// The InstaPay / wallet transfer in three taps: copy the number, copy the amount, send the screenshot on WhatsApp.
// At checkout it only shows the number (the order has no id yet); on the order page it has the WhatsApp button.
import { useState } from 'react';
import { useSpeak } from './I18n';

function Copy({ value, label }: { value: string; label: string }) {
  const { t } = useSpeak();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // The browsers inside Instagram and Facebook often block the clipboard API: copy the old way.
      const el = document.createElement('textarea');
      el.value = value; el.style.position = 'fixed'; el.style.opacity = '0';
      document.body.appendChild(el); el.select();
      const ok = document.execCommand('copy');
      el.remove();
      if (!ok) return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  };
  return <button type="button" className="btn ghost" style={{ minHeight: 44, whiteSpace: 'nowrap' }} onClick={copy}><span aria-live="polite">{done ? t('ip.copied') : label}</span></button>;
}

export function InstapayBox({ to, name, bank, amount, deposit, waHref }: { to?: string; name?: string; /** The bank, when `to` is a bank account number. */ bank?: { ar: string; en?: string }; amount: number; deposit?: boolean; waHref?: string }) {
  const { t, egp, en } = useSpeak();
  const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 } as const;
  return (
    <section className="box" style={{ display: 'grid', gap: 10 }} aria-label={t(bank ? 'instapayBank' : 'instapay')}>
      <b>{t(bank ? (deposit ? 'ip.titleDepositBank' : 'ip.titleBank') : deposit ? 'ip.titleDeposit' : 'ip.title', { x: egp(amount) })}</b>
      {to ? (
        <>
          {bank && <span className="small">{t('ip.howBank', { bank: (en && bank.en) || bank.ar })}</span>}
          <div style={row}><span dir="ltr" className="num" style={{ fontSize: 22, fontWeight: 700, userSelect: 'all', overflowWrap: 'anywhere' }}>{to}</span><Copy value={to} label={t(bank ? 'ip.copyAccount' : 'ip.copy')} /></div>
          <div style={row}><span className="num" style={{ fontSize: 18 }}>{egp(amount)}</span><Copy value={String(amount)} label={t('ip.copyAmount')} /></div>
          {name && bank && <div style={row}><span><span className="muted small">{t('ip.nameBank')}</span><br /><b style={{ overflowWrap: 'anywhere' }}>{name}</b></span><Copy value={name} label={t('ip.copyName')} /></div>}
          {name && !bank && <span className="muted small">{t('ip.name', { name })}</span>}
        </>
      ) : <span className="muted small">{t('ip.ask')}</span>}
      {waHref
        ? <a className="wa-confirm" href={waHref} rel="noopener" target="_blank"><b>💬 {t(to ? 'ip.send' : 'ip.askBtn')}</b><span className="small">{t('ip.sendSub')}</span></a>
        : to && <span className="muted small">{t('ip.next')}</span>}
    </section>
  );
}
