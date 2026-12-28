import Link from 'next/link';
import { catalog } from '@/lib/catalog';
import { dueFollowUps, followUpText, type FollowUp } from '@/lib/followups';
import { allNiches, getNiche } from '@/lib/niches';
import { sendFollowUp, skipFollowUp } from '../../actions';
import { NicheTabs, pickNiche } from '../shared';

export const metadata = { title: 'Follow-ups' };

export default async function FollowUps({ searchParams }: { searchParams: Promise<{ niche?: string }> }) {
  const niche = pickNiche(await searchParams);
  const cat = await catalog();
  const due = (await Promise.all(Object.values(allNiches()).filter((c) => !niche || c.id === niche).map((c) => dueFollowUps(c)))).flat();
  const list = (kind: FollowUp['kind'], title: string, hint: string, empty: string) => {
    const rows = due.filter((f) => f.kind === kind);
    return (
      <section className="panel">
        <h2>{title} <span className="sub">{hint}</span></h2>
        {rows.length ? (
          <div className="tbl"><table className="t">
            <thead><tr><th>Customer</th><th>Send</th><th>Order</th><th>Delivered</th><th>Message</th></tr></thead>
            <tbody>{rows.map((f) => (
              <tr key={f.order.id}>
                <td><b className="ar">{f.order.customer.name}</b><br /><span dir="ltr">{f.order.customer.phone}</span></td>
                <td style={{ minWidth: 170 }}>
                  <form action={sendFollowUp.bind(null, f.order.id, kind, 'ar')} style={{ display: 'inline' }}><button className="mini pri">💬 Send on WhatsApp</button></form>{' '}
                  <form action={sendFollowUp.bind(null, f.order.id, kind, 'en')} style={{ display: 'inline' }}><button className="mini">In English</button></form>{' '}
                  <form action={skipFollowUp.bind(null, f.order.id, kind, false)} style={{ display: 'inline' }}><button className="mini">Skip</button></form>{' '}
                  <form action={skipFollowUp.bind(null, f.order.id, kind, true)} style={{ display: 'inline' }}><button className="mini">Never message</button></form>
                </td>
                <td><Link href={`/admin/orders/${f.order.id}`}>#{f.order.id}</Link><br /><span className="ar">{f.order.items.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join('، ')}</span></td>
                <td>{f.days} days ago</td>
                <td><details><summary>Read it</summary><p className="ar" dir="rtl" style={{ whiteSpace: 'pre-wrap', maxWidth: 340, overflowWrap: 'anywhere' }}>{followUpText(f, getNiche(f.order.niche)!, cat.products)}</p></details></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="empty">{empty}</p>}
      </section>
    );
  };
  return (
    <>
      <div className="adm-top">
        <div><h1>Follow-ups</h1><p className="sub">Customers to message after a delivery. You send each message yourself from WhatsApp Business, once per order.</p></div>
        <NicheTabs base="/admin/followups" current={niche} />
      </div>
      {list('reorder', 'Coffee running low', 'counted from the weight they bought · the link refills their cart', 'Nobody is due for a reorder message today.')}
      {list('review', 'Ask how it was', '3 days after delivery, with the discount code · before you save their words as a review, ask if you may show them on the site', 'Nobody to ask for a review today.')}
    </>
  );
}
