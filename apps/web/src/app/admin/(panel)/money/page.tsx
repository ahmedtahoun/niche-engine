import Link from 'next/link';
import { bostaEnabled, trackingLink } from '@/lib/bosta';
import { catalog } from '@/lib/catalog';
import { COSTS_KEY, moneyReport, parseCosts, stockReport } from '@/lib/money-report';
import { allNiches } from '@/lib/niches';
import { store } from '@/lib/store';
import { addCost, pullBostaCharges, removeCost, saveTracking, stopCost } from '../../actions';
import { EGP, Pill, STATUS, pickNiche, plural } from '../shared';

export const metadata = { title: 'Money' };

const PERIODS = [['30', 'Last 30 days'], ['90', 'Last 90 days'], ['all', 'All time']] as const;
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Africa/Cairo' });
const minus = (n: number) => `${n > 0 ? '− ' : ''}${EGP(n)}`;
const signed = (n: number) => (n < 0 ? `− ${EGP(-n)}` : EGP(n));

export default async function Money({ searchParams }: { searchParams: Promise<{ niche?: string; days?: string; msg?: string }> }) {
  const sp = await searchParams;
  const niche = pickNiche(sp) ?? (allNiches().coffee ? 'coffee' : Object.keys(allNiches())[0]);
  const days = PERIODS.some(([d]) => d === sp.days) ? sp.days! : 'all';
  const since = days === 'all' ? '' : new Date(Date.now() - Number(days) * 864e5).toISOString();
  const [cat, orders, raw] = await Promise.all([catalog(), store().listOrders({ niche, limit: 5000 }), store().getKv(COSTS_KEY(niche))]);
  const costs = parseCosts(raw);
  const r = moneyReport(orders, cat.products, costs, since);
  const d = r.done;
  const st = stockReport(cat.products.filter((p) => p.niche === niche));
  const shipping = d.fees + d.share;
  const url = (n: string, p: string) => `/admin/money?niche=${n}&days=${p}`;

  return (
    <>
      <div className="adm-top">
        <div><h1>Money</h1><p className="sub">What came in, what each order cost, and what is left for you.</p></div>
        <nav className="adm-tabs" aria-label="Store">{Object.values(allNiches()).map((c) => <Link key={c.id} href={url(c.id, days)} aria-current={c.id === niche ? 'true' : undefined}>{c.brand.nameEn}</Link>)}</nav>
      </div>
      <div className="tools">
        <nav className="seg" aria-label="Period">{PERIODS.map(([p, label]) => <Link key={p} href={url(niche, p)} aria-current={p === days ? 'true' : undefined}>{label}</Link>)}</nav>
        {bostaEnabled(niche) && <form action={pullBostaCharges.bind(null, niche)}><button className="mini pri">↻ Read charges from Bosta</button></form>}
      </div>
      {sp.msg && <div className="toast" role="status">{sp.msg}</div>}

      <div className="kpis">
        <div className={`kpi ${d.net >= 0 ? 'good' : 'bad'}`}><small>Net profit</small><b>{signed(d.net)}</b><span>{plural(d.orders, 'delivered order')}, after coffee, shipping and other costs</span></div>
        <div className="kpi"><small>Still to collect</small><b>{EGP(r.open.toCollect)}</b><span>{plural(r.open.orders, 'open order')} · about {signed(r.open.net)} profit if delivered</span></div>
        <div className="kpi"><small>Shipping cost</small><b>{EGP(shipping + r.lostShipping)}</b><span>customers paid {EGP(d.chargedShipping)} of it</span></div>
        <div className="kpi"><small>Real cost per shipment</small><b>{r.perShipment === null ? '—' : EGP(r.perShipment)}</b><span>Bosta’s charge + package share</span></div>
      </div>
      {(r.unknown.fee > 0 || r.unknown.goods > 0) && (
        <div className="alert" style={{ '--c': 'var(--a-warn)' } as React.CSSProperties}><div><b>The profit looks higher than it is</b><small>
          {[r.unknown.fee && `${plural(r.unknown.fee, 'delivered order')} without a Bosta charge`, r.unknown.goods && `${plural(r.unknown.goods, 'order')} with a coffee that has no buying price`].filter(Boolean).join(' · ')}
        </small></div></div>
      )}

      <div className="two-col">
        <section className="panel">
          <h2>Where the money went</h2>
          <dl className="sumline">
            <div><dt>Sales delivered<small>what customers paid, delivery included</small></dt><dd>{EGP(d.sales)}</dd></div>
            <div><dt>Coffee at buying price</dt><dd>{minus(d.goods)}</dd></div>
            <div><dt>Bosta’s charges<small>transfer, insurance and VAT</small></dt><dd>{minus(d.fees)}</dd></div>
            <div><dt>Prepaid packages<small>each shipment’s share</small></dt><dd>{minus(d.share)}</dd></div>
            <div><dt>Orders that came back<small>shipping you still paid</small></dt><dd>{minus(r.lostShipping)}</dd></div>
            <div><dt>Other costs<small>from the list below</small></dt><dd>{minus(d.other)}</dd></div>
            <div className="grand"><dt>Net profit</dt><dd>{signed(d.net)}</dd></div>
          </dl>
        </section>
        <section className="panel">
          <h2>Who holds the cash</h2>
          <dl className="sumline">
            <div><dt>Collected by Bosta</dt><dd>{EGP(d.bosta)}</dd></div>
            <div><dt>Bosta’s charges taken from it</dt><dd>{minus(d.fees)}</dd></div>
            <div><dt>Sent to your bank by Bosta</dt><dd>{signed(d.bosta - d.fees)}</dd></div>
            <div><dt>Should have reached you directly<small>InstaPay, deposits, card, or cash in hand: check these</small></dt><dd>{EGP(d.direct)}</dd></div>
          </dl>
        </section>
      </div>

      <section className="panel">
        <h2>Stock you hold now</h2>
        {st.rows.length ? <>
          <div className="kpis">
            <div className="kpi"><small>Paid for it</small><b>{EGP(st.cost)}</b><span>{plural(st.units, 'bag')}, at buying price</span></div>
            <div className="kpi"><small>Sells for</small><b>{EGP(st.sale)}</b><span>at today’s prices</span></div>
            <div className="kpi good"><small>Profit when it sells</small><b>{signed(st.profit)}</b><span>before delivery and ads</span></div>
          </div>
          {st.unpriced.units > 0 && <p className="warn-t">{plural(st.unpriced.units, 'bag')} (selling for {EGP(st.unpriced.sale)}) have no buying price, so they are missing from “Paid for it” and from the profit. Add the price on the product’s page.</p>}
          <div className="tbl"><table className="t">
            <thead><tr><th>Product</th><th className="r">Bags</th><th className="r">Buy</th><th className="r">Sell</th><th className="r">Paid for it</th><th className="r">Sells for</th><th className="r">Profit</th></tr></thead>
            <tbody>{st.rows.map((x) => (
              <tr key={`${x.product.id}·${x.option}`}>
                <td><Link href={`/admin/products/${x.product.id}`}>{x.product.en?.name ?? x.product.nameAr}</Link> <small className="sub2 ar">{x.option}</small></td>
                <td className="r">{x.units}</td>
                <td className="r">{x.cost === null ? <span className="warn-t">no price</span> : EGP(x.cost)}</td>
                <td className="r">{EGP(x.price)}</td>
                <td className="r">{x.cost === null ? '—' : EGP(x.cost * x.units)}</td>
                <td className="r">{EGP(x.price * x.units)}</td>
                <td className="r"><b>{x.profit === null ? '—' : signed(x.profit)}</b></td>
              </tr>
            ))}</tbody>
          </table></div>
        </> : <p className="empty">No stock counted.</p>}
      </section>

      <section className="panel">
        <h2>Order by order</h2>
        {r.rows.length ? <div className="tbl"><table className="t" style={{ minWidth: 980 }}>
          <thead><tr><th>Order</th><th>Status</th><th className="r">Customer pays</th><th className="r">Coffee</th><th className="r">Bosta</th><th className="r">Package</th><th className="r">Left</th><th className="r">Paid directly</th><th>Bosta number</th></tr></thead>
          <tbody>{r.rows.map((x) => (
            <tr key={x.order.id}>
              <td><Link href={`/admin/orders/${x.order.id}`}>#{x.order.id}</Link> <small className="sub2 ar">{day(x.order.createdAt)} · {x.order.customer.name}</small></td>
              <td><Pill kind={STATUS[x.order.status][1]}>{STATUS[x.order.status][0]}</Pill></td>
              <td className="r">{EGP(x.sales)}</td>
              <td className="r">{x.goods === null ? <span className="warn-t">no price</span> : minus(x.goods)}</td>
              <td className="r">{x.fee === null ? <span className={x.partial ? 'warn-t' : 'sub'}>{x.group === 'open' ? 'not yet' : 'unknown'}</span> : minus(x.fee)}</td>
              <td className="r">{x.share ? minus(x.share) : '—'}</td>
              <td className="r"><b className={x.net < 0 ? 'bad-t' : undefined}>{x.partial ? '≤ ' : ''}{signed(x.net)}</b></td>
              <td className="r">{x.group === 'done' && x.direct > 0 ? EGP(x.direct) : '—'}</td>
              <td><form className="trk" action={saveTracking.bind(null, x.order.id)}>
                <input className="cell" name="tracking" defaultValue={x.tracking ?? ''} inputMode="numeric" aria-label={`Bosta number of order ${x.order.id}`} placeholder="none" />
                <button className="mini">Save</button>
                {x.tracking && <a className="mini" href={trackingLink(x.tracking)} target="_blank" rel="noreferrer" aria-label={`Track order ${x.order.id}`}>↗</a>}
              </form></td>
            </tr>
          ))}</tbody>
        </table></div> : <p className="empty">No orders in this period.</p>}
      </section>

      <section className="panel">
        <h2>Packages and other costs</h2>
        <p className="sub" style={{ marginTop: 0 }}>Add every Bosta package you buy, and costs like pickups, ads and bags. If a cost is shared with another shop, add only this shop’s part.</p>
        {costs.length ? <div className="tbl"><table className="t">
          <thead><tr><th>Date</th><th>What</th><th className="r">Amount</th><th></th></tr></thead>
          <tbody>{[...costs].sort((a, b) => b.date.localeCompare(a.date)).map((c) => (
            <tr key={c.id}><td>{day(c.date)}</td><td>{c.label}{c.kind === 'package' && <small className="sub2">{plural(c.orders ?? 0, 'order')} · {EGP(c.amount / (c.orders || 1))} each{c.until ? ` · until ${day(c.until)}` : ''}</small>}{c.monthly && <small className="sub2">{c.until ? `was monthly, stopped ${day(c.until)}` : 'every month'}</small>}</td>
              <td className="r">{EGP(c.amount)}</td><td className="r">{c.monthly && !c.until && <form action={stopCost.bind(null, niche, c.id)} style={{ display: 'inline-block', marginInlineEnd: 6 }}><button className="mini">Stop</button></form>}<form style={{ display: 'inline-block' }} action={removeCost.bind(null, niche, c.id)}><button className="mini danger">Remove</button></form></td></tr>
          ))}</tbody>
        </table></div> : <p className="empty">Nothing added yet.</p>}
        <div className="two-col">
          <form className="costform" action={addCost.bind(null, niche)}>
            <input type="hidden" name="kind" value="package" />
            <label>Package bought on<input type="date" name="date" required /></label>
            <label>Ends on<input type="date" name="until" /></label>
            <label>Price, EGP<input type="number" name="amount" min="1" step="0.01" required style={{ width: 90 }} /></label>
            <label>Orders<input type="number" name="orders" min="1" required style={{ width: 70 }} /></label>
            <button className="mini pri">Add package</button>
          </form>
          <form className="costform" action={addCost.bind(null, niche)}>
            <input type="hidden" name="kind" value="other" />
            <label>Date<input type="date" name="date" required /></label>
            <label>What<input name="label" placeholder="Ads, pickup, bags…" required maxLength={80} /></label>
            <label>Amount, EGP<input type="number" name="amount" min="1" step="0.01" required style={{ width: 90 }} /></label>
            <label className="chk"><input type="checkbox" name="monthly" value="1" />Every month</label>
            <button className="mini pri">Add cost</button>
          </form>
        </div>
      </section>
    </>
  );
}
