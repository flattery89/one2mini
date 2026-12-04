// Shop summary from the Etsy API: orders and revenue over a window, plus active listings.
//
//   node tools/etsy/summary.mjs            # last 7 days
//   node tools/etsy/summary.mjs 30         # last 30 days
//   node tools/etsy/summary.mjs 30 --json  # machine-readable
//
// Visits and traffic are not in Etsy's API; those still come from Shop Manager.

import { etsyGet, etsyGetAll, shopId } from './lib.mjs';

const days = Number(process.argv[2]) || 7;
const asJson = process.argv.includes('--json');
const since = Math.floor(Date.now() / 1000) - days * 86400;
const id = await shopId();

const money = (m) => (m ? m.amount / m.divisor : 0);
const fmt = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const [shop, receipts, listings] = await Promise.all([
  etsyGet(`/shops/${id}`),
  etsyGetAll(`/shops/${id}/receipts`, { min_created: since }),
  etsyGetAll(`/shops/${id}/listings/active`),
]);

const paid = receipts.filter((r) => r.is_paid);
const items = paid.flatMap((r) => r.transactions ?? []);
const byListing = new Map();
for (const t of items) {
  const cur = byListing.get(t.title) ?? { qty: 0, revenue: 0 };
  cur.qty += t.quantity;
  cur.revenue += money(t.price) * t.quantity;
  byListing.set(t.title, cur);
}
const top = [...byListing.entries()].sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);

const summary = {
  shop: shop.shop_name,
  window_days: days,
  orders: paid.length,
  items_sold: items.reduce((s, t) => s + t.quantity, 0),
  revenue: paid.reduce((s, r) => s + money(r.grandtotal), 0),
  top_sellers: top.map(([title, v]) => ({ title, ...v })),
  active_listings: listings.length,
  lifetime_sales: shop.transaction_sold_count,
  reviews: { count: shop.review_count, average: shop.review_average },
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`${summary.shop}: last ${days} days`);
  console.log(`  Orders:          ${summary.orders}`);
  console.log(`  Items sold:      ${summary.items_sold}`);
  console.log(`  Revenue:         ${fmt(summary.revenue)} (order totals incl. shipping and tax)`);
  if (top.length) {
    console.log('  Top sellers:');
    for (const t of summary.top_sellers) console.log(`    ${t.qty} × ${t.title.slice(0, 70)}`);
  }
  console.log(`  Active listings: ${summary.active_listings}`);
  console.log(`  Lifetime sales:  ${summary.lifetime_sales}`);
  console.log(`  Reviews:         ${summary.reviews.count} (avg ${summary.reviews.average?.toFixed?.(2) ?? '—'})`);
}
