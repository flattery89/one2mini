// Weekly / monthly / quarterly Etsy shop reports, ready to email.
//
//   node tools/etsy/report.mjs --due        # whatever is due today (Mon = weekly, 1st = monthly,
//                                           #   Jan/Apr/Jul/Oct 1st = quarterly, Jan 1st = yearly
//                                           #   "Wrapped"); [] if nothing
//   node tools/etsy/report.mjs weekly       # force one: weekly | monthly | quarterly | yearly
//   node tools/etsy/report.mjs yearly --preview   # Wrapped for this year so far
//
// Prints a JSON array of { period, subject, text, html }. Each report covers the
// last *complete* period and compares it with the one before. All dates are
// America/New_York. Visits/traffic aren't in Etsy's API, so they're not here.

process.env.TZ = 'America/New_York';
import { etsyGet, etsyGetAll, shopId } from './lib.mjs';
import { buildWrapped } from './wrapped.mjs';

const arg = process.argv[2];
const today = new Date();
today.setHours(0, 0, 0, 0);

function due(d) {
  const out = [];
  if (d.getDay() === 1) out.push('weekly');
  if (d.getDate() === 1) out.push('monthly');
  if (d.getDate() === 1 && d.getMonth() % 3 === 0) out.push('quarterly');
  if (d.getDate() === 1 && d.getMonth() === 0) out.push('yearly');
  return out;
}

// [start, end) of the last complete period before `d`, and the one before that.
function windows(period, d) {
  const mk = (y, m, day = 1) => new Date(y, m, day);
  if (period === 'weekly') {
    const end = new Date(d); end.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // this Monday
    const start = new Date(end); start.setDate(end.getDate() - 7);
    const prev = new Date(start); prev.setDate(start.getDate() - 7);
    return { cur: [start, end], prev: [prev, start] };
  }
  if (period === 'monthly') {
    const end = mk(d.getFullYear(), d.getMonth());
    return { cur: [mk(end.getFullYear(), end.getMonth() - 1), end], prev: [mk(end.getFullYear(), end.getMonth() - 2), mk(end.getFullYear(), end.getMonth() - 1)] };
  }
  if (period === 'quarterly') {
    const end = mk(d.getFullYear(), d.getMonth() - (d.getMonth() % 3));
    return { cur: [mk(end.getFullYear(), end.getMonth() - 3), end], prev: [mk(end.getFullYear(), end.getMonth() - 6), mk(end.getFullYear(), end.getMonth() - 3)] };
  }
  throw new Error(`Unknown period "${period}" (weekly | monthly | quarterly)`);
}

const secs = (d) => Math.floor(d.getTime() / 1000);
const money = (m) => (m ? m.amount / m.divisor : 0);
const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const day = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function stats(id, [start, end]) {
  const receipts = await etsyGetAll(`/shops/${id}/receipts`, { min_created: secs(start), max_created: secs(end) - 1 });
  const paid = receipts.filter((r) => r.is_paid);
  const items = paid.flatMap((r) => r.transactions ?? []);
  const byListing = new Map();
  for (const t of items) {
    const cur = byListing.get(t.title) ?? { qty: 0, revenue: 0 };
    cur.qty += t.quantity;
    cur.revenue += money(t.price) * t.quantity;
    byListing.set(t.title, cur);
  }
  let reviews = null;
  try {
    const r = await etsyGetAll(`/shops/${id}/reviews`, { min_created: secs(start), max_created: secs(end) - 1 });
    reviews = { count: r.length, average: r.length ? r.reduce((s, x) => s + x.rating, 0) / r.length : null };
  } catch { /* reviews endpoint unavailable; leave out */ }
  return {
    orders: paid.length,
    items: items.reduce((s, t) => s + t.quantity, 0),
    revenue: paid.reduce((s, r) => s + money(r.grandtotal), 0),
    itemSales: paid.reduce((s, r) => s + money(r.subtotal), 0),
    top: [...byListing.entries()].sort((a, b) => b[1].qty - a[1].qty || b[1].revenue - a[1].revenue).slice(0, 5),
    reviews,
  };
}

function change(cur, prev, fmt = String) {
  if (Math.abs(cur - prev) < 0.005) return 'same as before';
  if (prev === 0) return `up from ${fmt(0)}`;
  const pct = Math.round(((cur - prev) / prev) * 100);
  return `${pct >= 0 ? 'up' : 'down'} ${Math.abs(pct)}% from ${fmt(prev)}`;
}

async function build(period, shop, id) {
  const w = windows(period, today);
  const [cur, prev] = await Promise.all([stats(id, w.cur), stats(id, w.prev)]);
  const lastDay = new Date(w.cur[1]); lastDay.setDate(lastDay.getDate() - 1);
  const label = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly' }[period];
  const prevName = { weekly: 'the week before', monthly: 'the month before', quarterly: 'the quarter before' }[period];
  const range = `${day(w.cur[0])} – ${day(lastDay)}`;
  const subject = `One2Mini ${label} Etsy Report: ${range}`;

  const rows = [
    ['Orders', String(cur.orders), change(cur.orders, prev.orders)],
    ['Items sold', String(cur.items), change(cur.items, prev.items)],
    ['Revenue (order totals)', usd(cur.revenue), change(cur.revenue, prev.revenue, usd)],
    ['Item sales (before shipping & tax)', usd(cur.itemSales), change(cur.itemSales, prev.itemSales, usd)],
  ];
  if (cur.reviews) rows.push(['New reviews', cur.reviews.count ? `${cur.reviews.count} (avg ${cur.reviews.average.toFixed(1)} ★)` : '0', '']);
  const totals = [
    ['Active listings', String(shop.listing_active_count)],
    ['Lifetime sales', String(shop.transaction_sold_count)],
    ['All-time reviews', `${shop.review_count} (avg ${Number(shop.review_average).toFixed(2)} ★)`],
  ];

  const text = [
    `One2Mini ${label} Etsy Report`,
    range,
    '',
    ...rows.map(([k, v, c]) => `${k}: ${v}${c ? ` (${c})` : ''}`),
    '',
    'Top sellers:',
    ...(cur.top.length ? cur.top.map(([t, v]) => `  ${v.qty} x ${t}`) : ['  No sales this period.']),
    '',
    'Shop totals:',
    ...totals.map(([k, v]) => `  ${k}: ${v}`),
    '',
    `Compared with ${prevName}. Visits and traffic aren't available to apps; see Etsy Shop Manager for those.`,
  ].join('\n');

  const td = 'padding:8px 12px;border-bottom:1px solid #eee';
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:600px;color:#222">
<h2 style="margin:0 0 4px">One2Mini ${label} Etsy Report</h2>
<p style="margin:0 0 16px;color:#666">${esc(range)}</p>
<table style="border-collapse:collapse;width:100%">${rows.map(([k, v, c]) => `<tr><td style="${td}">${esc(k)}</td><td style="${td};font-weight:600;text-align:right">${esc(v)}</td><td style="${td};color:#666;font-size:13px">${esc(c)}</td></tr>`).join('')}</table>
<h3 style="margin:20px 0 8px">Top sellers</h3>
${cur.top.length ? `<ol style="margin:0;padding-left:20px">${cur.top.map(([t, v]) => `<li>${esc(t)} <b>(${v.qty} sold)</b></li>`).join('')}</ol>` : '<p>No sales this period.</p>'}
<h3 style="margin:20px 0 8px">Shop totals</h3>
<table style="border-collapse:collapse">${totals.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0">${esc(k)}</td><td style="font-weight:600">${esc(v)}</td></tr>`).join('')}</table>
<p style="margin-top:20px;color:#888;font-size:12px">Compared with ${prevName}. Visits and traffic aren't available to apps; see Etsy Shop Manager for those.</p>
</div>`;

  return { period, subject, text, html };
}

// Year in review ("Wrapped"): last complete calendar year, or with --preview the
// current year so far (through yesterday).
function yearly(id) {
  const preview = process.argv.includes('--preview');
  const year = today.getFullYear() - (preview ? 0 : 1);
  const start = new Date(year, 0, 1);
  const end = preview ? today : new Date(year + 1, 0, 1);
  return buildWrapped(id, { start, end, prevStart: new Date(year - 1, 0, 1), year, preview });
}

const periods = arg === '--due' ? due(today) : [arg ?? 'weekly'];
if (!periods.length) {
  console.log('[]');
} else {
  const id = await shopId();
  const shop = await etsyGet(`/shops/${id}`);
  const out = [];
  for (const p of periods) out.push(p === 'yearly' ? await yearly(id) : await build(p, shop, id));
  console.log(JSON.stringify(out, null, 2));
}
