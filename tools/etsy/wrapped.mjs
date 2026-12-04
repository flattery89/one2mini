// "One2Mini Wrapped": a year-in-review email in the spirit of a music-app year recap.
// Built from Etsy receipts and reviews. Email-safe HTML: tables, inline styles, no scripts,
// solid brand colors (gradients and web fonts don't survive Yahoo/Gmail reliably).

import { etsyGetAll } from './lib.mjs';

const C = {
  plum: '#4b2a60', teal: '#68a9a1', tealDeep: '#1f5a54', lilac: '#d1b3d6',
  yellow: '#faec69', cream: '#fffaf0', ink: '#2a2433', white: '#ffffff',
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'Washington DC', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', PR: 'Puerto Rico' };

const secs = (d) => Math.floor(d.getTime() / 1000);
const money = (m) => (m ? m.amount / m.divisor : 0);
const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// "Fred the Cat | Lights Out Kitty | Dark Romance…" -> "Fred the Cat"
const short = (t) => t.split(/\s+[|–-]\s+/)[0].trim();
const listJoin = (a) => (a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

async function yearData(id, start, end) {
  const range = { min_created: secs(start), max_created: secs(end) - 1 };
  const receipts = (await etsyGetAll(`/shops/${id}/receipts`, range)).filter((r) => r.is_paid);
  let reviews = [];
  try { reviews = await etsyGetAll(`/shops/${id}/reviews`, range); } catch { /* optional */ }
  return { receipts, reviews };
}

function crunch({ receipts, reviews }) {
  const items = receipts.flatMap((r) => (r.transactions ?? []).map((t) => ({ ...t, when: new Date(r.created_timestamp * 1000) })));
  const qty = items.reduce((s, t) => s + t.quantity, 0);

  const byListing = new Map();
  for (const t of items) {
    const cur = byListing.get(t.listing_id) ?? { title: t.title, qty: 0 };
    cur.qty += t.quantity;
    byListing.set(t.listing_id, cur);
  }
  const top = [...byListing.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);

  const months = Array(12).fill(0);
  const weekdays = Array(7).fill(0);
  for (const t of items) { months[t.when.getMonth()] += t.quantity; }
  for (const r of receipts) weekdays[new Date(r.created_timestamp * 1000).getDay()] += 1;

  const states = new Map();
  const countries = new Set();
  for (const r of receipts) {
    countries.add(r.country_iso);
    if (r.country_iso === 'US' && r.state) states.set(r.state, (states.get(r.state) ?? 0) + 1);
  }

  const buyers = new Map();
  for (const r of receipts) buyers.set(r.buyer_user_id, (buyers.get(r.buyer_user_id) ?? 0) + 1);

  const biggest = receipts.reduce((m, r) => Math.max(m, (r.transactions ?? []).reduce((s, t) => s + t.quantity, 0)), 0);
  const first = receipts.length ? new Date(Math.min(...receipts.map((r) => r.created_timestamp)) * 1000) : null;

  const fiveStar = reviews.filter((r) => r.rating === 5 && r.review && r.review.trim().length > 15);
  const quote = fiveStar.sort((a, b) => b.created_timestamp - a.created_timestamp)
    .map((r) => r.review.trim().replace(/\s+/g, ' '))
    .find((t) => t.length <= 220) ?? null;

  return {
    orders: receipts.length,
    qty,
    revenue: receipts.reduce((s, r) => s + money(r.grandtotal), 0),
    itemSales: receipts.reduce((s, r) => s + money(r.subtotal), 0),
    top,
    months,
    bestMonths: months.map((n, i) => (n === Math.max(...months) ? i : -1)).filter((i) => i >= 0),
    bestDays: weekdays.map((n, i) => (n === Math.max(...weekdays) ? i : -1)).filter((i) => i >= 0),
    states: [...states.entries()].sort((a, b) => b[1] - a[1]),
    countries: [...countries].filter(Boolean),
    repeatBuyers: [...buyers.values()].filter((n) => n > 1).length,
    buyers: buyers.size,
    biggest,
    first,
    reviews: { count: reviews.length, avg: reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null },
    quote,
  };
}

function growth(cur, prev) {
  if (!prev) return null;
  const pct = Math.round(((cur - prev) / prev) * 100);
  return pct;
}

// One full-width colored card.
function card(bg, fg, inner) {
  return `<tr><td style="padding:0 0 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td bgcolor="${bg}" style="background:${bg};color:${fg};border-radius:22px;padding:30px 28px">${inner}</td></tr></table></td></tr>`;
}
const kicker = (t, fg) => `<div style="font:700 13px/1.2 Helvetica,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:${fg};opacity:.85;margin:0 0 10px">${t}</div>`;
const big = (t, fg, size = 56) => `<div style="font:900 ${size}px/1.02 'Arial Black',Helvetica,Arial,sans-serif;color:${fg};margin:0 0 8px;letter-spacing:-1px">${t}</div>`;
const line = (t, fg) => `<div style="font:400 17px/1.45 Helvetica,Arial,sans-serif;color:${fg};margin:0">${t}</div>`;

export async function buildWrapped(id, { start, end, prevStart, year, preview }) {
  const [curRaw, prevRaw] = await Promise.all([yearData(id, start, end), yearData(id, prevStart, start)]);
  const d = crunch(curRaw);
  const p = crunch(prevRaw);

  const lastDay = new Date(end); lastDay.setDate(lastDay.getDate() - 1);
  const through = lastDay.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const subject = preview
    ? `One2Mini Wrapped ${year} (sneak peek through ${through})`
    : `One2Mini Wrapped ${year}: your year on Etsy`;

  const g = growth(d.qty, p.qty);
  const gRev = growth(d.revenue, p.revenue);
  const maxMonth = Math.max(1, ...d.months);
  const monthsShown = preview ? lastDay.getMonth() + 1 : 12;

  const cards = [];

  cards.push(card(C.plum, C.white,
    kicker(preview ? `Sneak peek · through ${through}` : 'Your year on Etsy', C.yellow) +
    big(`One2Mini<br>Wrapped ${year}`, C.white, 50) +
    line(`${plural(d.orders, 'order')}. ${plural(d.qty, 'sticker')}. One very good year. Let's look back.`, C.lilac)));

  cards.push(card(C.teal, C.white,
    kicker('This year you sold', C.white) +
    big(plural(d.qty, 'sticker'), C.white, 60) +
    line(`across ${plural(d.orders, 'order')} to ${plural(d.buyers, 'happy buyer')}` +
      (g !== null && p.qty ? `. That's <b>${g >= 0 ? 'up' : 'down'} ${Math.abs(g)}%</b> from ${plural(p.qty, 'sticker')} in ${year - 1}.` : '.'), C.white)));

  if (d.top.length) {
    const [no1, ...rest] = d.top;
    cards.push(card(C.yellow, C.ink,
      kicker('Your #1 sticker of the year', C.plum) +
      big(esc(short(no1.title)), C.plum, 40) +
      line(`${plural(no1.qty, 'copy', 'copies')} sold. The people have spoken.`, C.ink) +
      (rest.length ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:18px">${rest.map((t, i) =>
        `<tr><td style="font:900 22px 'Arial Black',Helvetica,Arial,sans-serif;color:${C.plum};padding:4px 14px 4px 0;vertical-align:top">${i + 2}</td><td style="font:400 16px/1.35 Helvetica,Arial,sans-serif;color:${C.ink};padding:6px 0">${esc(short(t.title))} <span style="opacity:.6">· ${t.qty}</span></td></tr>`).join('')}</table>` : '')));
  }

  if (d.qty) {
    const bars = d.months.slice(0, monthsShown).map((n, i) => {
      const w = Math.max(2, Math.round((n / maxMonth) * 100));
      const hot = d.bestMonths.includes(i);
      return `<tr><td style="font:700 12px Helvetica,Arial,sans-serif;color:${C.plum};padding:3px 10px 3px 0;width:34px">${MONTHS[i].slice(0, 3)}</td><td style="padding:3px 0"><table role="presentation" width="${w}%" cellpadding="0" cellspacing="0"><tr><td bgcolor="${hot ? C.plum : C.white}" style="background:${hot ? C.plum : C.white};height:14px;border-radius:7px;font-size:0;line-height:0">&nbsp;</td></tr></table></td><td style="font:700 12px Helvetica,Arial,sans-serif;color:${C.plum};padding:3px 0 3px 8px;width:24px;text-align:right">${n}</td></tr>`;
    }).join('');
    const bm = d.bestMonths, peak = d.months[bm[0]];
    const tie = bm.length > 1;
    cards.push(card(C.lilac, C.plum,
      kicker(tie ? 'Your biggest months' : 'Your biggest month', C.plum) +
      big(tie ? (bm.length === 2 ? bm.map((i) => MONTHS[i]).join(' &amp; ') : `${bm.length}-way tie!`) : MONTHS[bm[0]], C.plum, tie && bm.length > 2 ? 48 : 52) +
      line(tie ? `${listJoin(bm.map((i) => MONTHS[i]))} each moved ${plural(peak, 'sticker')}.` : `${plural(peak, 'sticker')} flew out the door.`, C.plum) +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px">${bars}</table>`));
  }

  if (d.states.length) {
    const intl = d.countries.filter((c) => c !== 'US').length;
    const topStates = d.states.slice(0, 3).map(([s]) => STATES[s] ?? s);
    cards.push(card(C.tealDeep, C.white,
      kicker('Your stickers went on a road trip', C.yellow) +
      big(plural(d.states.length, 'state'), C.white, 60) +
      line(`Most-shipped: ${esc(topStates.join(', '))}.` + (intl ? ` Plus ${plural(intl, 'other country', 'other countries')}!` : ''), C.teal)));
  }

  const fanBits = [];
  if (d.repeatBuyers) fanBits.push(`<b>${plural(d.repeatBuyers, 'buyer')}</b> came back for more`);
  if (d.biggest > 1) fanBits.push(`the biggest single order was <b>${d.biggest} stickers</b>`);
  if (d.orders && d.bestDays.length <= 2) fanBits.push(`your busiest day for orders was <b>${d.bestDays.map((i) => DAYS[i]).join(' and ')}</b>`);
  if (fanBits.length) {
    cards.push(card(C.cream, C.ink,
      kicker('Fun facts', C.tealDeep) +
      `<ul style="margin:0;padding-left:20px;font:400 17px/1.6 Helvetica,Arial,sans-serif;color:${C.ink}">${fanBits.map((b) => `<li>${b[0].toUpperCase() + b.slice(1)}.</li>`).join('')}</ul>`));
  }

  if (d.reviews.count) {
    cards.push(card(C.yellow, C.ink,
      kicker('The reviews are in', C.plum) +
      big(`${d.reviews.avg.toFixed(1)} ★`, C.plum, 60) +
      line(`from ${plural(d.reviews.count, 'new review')} this year.`, C.ink) +
      (d.quote ? `<div style="margin-top:18px;padding:16px 18px;background:${C.white};border-radius:14px;font:italic 400 17px/1.5 Georgia,serif;color:${C.ink}">“${esc(d.quote)}”</div>` : '')));
  }

  cards.push(card(C.plum, C.white,
    kicker(preview ? 'So far this year' : 'The bottom line', C.yellow) +
    big(usd(d.revenue), C.white, 56) +
    line(`in orders (${usd(d.itemSales)} in stickers before shipping and tax)` +
      (gRev !== null && p.revenue ? `, <b>${gRev >= 0 ? 'up' : 'down'} ${Math.abs(gRev)}%</b> from ${year - 1}` : '') + '.', C.lilac) +
    (d.first ? line(`<br>First sale of the year: ${d.first.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.`, C.lilac) : '') +
    `<div style="font:900 26px/1.2 'Arial Black',Helvetica,Arial,sans-serif;color:${C.yellow};margin-top:22px">Here's to ${year + 1} ✨</div>`));

  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4efe6" style="background:#f4efe6"><tr><td align="center" style="padding:20px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">${cards.join('\n')}
<tr><td style="font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#8a8294;text-align:center;padding:4px 8px 10px">From your Etsy shop data${preview ? ` · ${year} so far` : ''}. Visits and traffic aren't available to apps.</td></tr>
</table></td></tr></table>`;

  const text = [
    `One2Mini Wrapped ${year}${preview ? ` (sneak peek through ${through})` : ''}`,
    '',
    `Stickers sold: ${d.qty}${g !== null && p.qty ? ` (${g >= 0 ? 'up' : 'down'} ${Math.abs(g)}% from ${year - 1})` : ''}`,
    `Orders: ${d.orders}, buyers: ${d.buyers}, repeat buyers: ${d.repeatBuyers}`,
    d.top.length ? `#1 sticker: ${short(d.top[0].title)} (${d.top[0].qty})` : '',
    ...d.top.slice(1).map((t, i) => `  ${i + 2}. ${short(t.title)} (${t.qty})`),
    d.qty ? `Biggest month: ${listJoin(d.bestMonths.map((i) => MONTHS[i]))} (${d.months[d.bestMonths[0]]} stickers${d.bestMonths.length > 1 ? ' each' : ''})` : '',
    d.states.length ? `States shipped to: ${d.states.length}` : '',
    d.orders && d.bestDays.length <= 2 ? `Busiest day: ${d.bestDays.map((i) => DAYS[i]).join(' and ')}` : '',
    d.reviews.count ? `New reviews: ${d.reviews.count} (avg ${d.reviews.avg.toFixed(1)})` : '',
    d.quote ? `Favorite review: "${d.quote}"` : '',
    `Orders total: ${usd(d.revenue)} (${usd(d.itemSales)} in stickers)${gRev !== null && p.revenue ? `, ${gRev >= 0 ? 'up' : 'down'} ${Math.abs(gRev)}% from ${year - 1}` : ''}`,
    '',
    `Here's to ${year + 1}!`,
  ].filter((l) => l !== '').join('\n');

  return { period: 'yearly', subject, text, html };
}
