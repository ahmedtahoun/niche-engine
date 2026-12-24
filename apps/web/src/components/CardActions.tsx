'use client';
// Order page of an unpaid card order: pay now, or switch to cash. While a payment is being checked,
// the page refreshes itself a few times (Paymob's notice usually arrives within seconds).
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { payByCard, payCashInstead } from '@/app/actions';
import { purchaseEventId } from '@/lib/meta-ids';
import { useSpeak } from './I18n';
import { track, type PixelData } from './Pixel';

export function CardActions({ niche, id, due, checking }: { niche: string; id: number; due: string; checking: boolean }) {
  const router = useRouter();
  const { t } = useSpeak();
  const [pending, start] = useTransition();
  const [off, setOff] = useState(false);
  useEffect(() => {
    if (!checking) return;
    let left = 10;
    const timer = setInterval(() => { router.refresh(); if (--left <= 0) clearInterval(timer); }, 3000);
    return () => clearInterval(timer);
  }, [checking, router]);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <button className="btn primary block" disabled={pending} onClick={() => start(async () => {
        const url = await payByCard(niche, id).catch(() => null);
        if (url) window.location.assign(url); else { setOff(true); router.refresh(); }
      })}>{t('card.payNow', { x: due })}</button>
      {off && <div className="note bad" role="alert">{t('card.off')}</div>}
      <button className="btn ghost block" disabled={pending} onClick={() => start(async () => { await payCashInstead(niche, id); router.refresh(); })}>{t('card.cash')}</button>
    </div>
  );
}

/** Meta Pixel Purchase once the card payment is in (same event id as the server's event, so Meta counts it once). */
export function PaidPixel({ id, data }: { id: number; data: PixelData }) {
  useEffect(() => {
    track('Purchase', data, purchaseEventId(id));
    // A reload or a shared address must not send it again.
    window.history.replaceState(null, '', window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return null;
}
