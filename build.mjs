// Builds the static One2Mini site into docs/. Run: node build.mjs
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collections, products, reviews, ETSY_SHOP, AMAZON_BOOK } from './src/catalog.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'docs');
const SITE = 'https://flattery89.github.io/one2mini/';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => `$${n.toFixed(2)}`;
const byId = (id) => products.find((p) => p.id === id);
const inCollection = (slug) => products.filter((p) => p.collection === slug);
const collectionOf = (p) => collections.find((c) => c.slug === p.collection);
const everyday = collections.filter((c) => !c.adult);
const spicy = collections.find((c) => c.adult);

const SPARKLE = (cls) => `<svg class="sparkle ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0c1 7 4 10.5 12 12-8 1.5-11 5-12 12-1-7-4-10.5-12-12C8 10.5 11 7 12 0z"/></svg>`;

const sticker = (root, p, sizes = '(max-width: 640px) 46vw, (max-width: 960px) 30vw, 260px') =>
  `<img src="${root}assets/img/stickers/${p.id}-480.webp" srcset="${root}assets/img/stickers/${p.id}-480.webp 480w, ${root}assets/img/stickers/${p.id}-960.webp 960w" sizes="${sizes}" alt="${esc(p.alt)}" width="480" height="600" loading="lazy" decoding="async">`;

const card = (root, p) => `<li><a class="card" href="${root}stickers/${p.slug}/">
  ${sticker(root, p)}
  <span class="card-name">${esc(p.name)}</span>
  <span class="card-price">${money(p.price)}</span>
</a></li>`;

const grid = (root, list) => `<ul class="grid">${list.map((p) => card(root, p)).join('')}</ul>`;

const stamp = (root, c) => `<a class="stamp" href="${root}collections/${c.slug}/"><span class="stamp-in">
  ${sticker(root, byId(c.cover), '(max-width: 760px) 90vw, 340px')}
  <span class="stamp-text"><b>${esc(c.name)}</b><span>${esc(c.short)}</span></span>
</span></a>`;

const quotes = (list) => `<ul class="quotes">${list.map((r) => `<li>
  <div class="stars" role="img" aria-label="5 out of 5 stars">★★★★★</div>
  <blockquote>${esc(r.text)}</blockquote>
  <cite>${esc(r.who)}${r.where ? `, ${esc(r.where)}` : ', on Etsy'}</cite>
</li>`).join('')}</ul>`;

const NAV = [
  ['shop/', 'Stickers'],
  ['otttis/', 'Otttis'],
  ['about/', 'About'],
  ['faq/', 'FAQ'],
  ['contact/', 'Contact'],
];

function layout({ path, title, description, body, root, schema, image = 'assets/img/brand/share.jpg', robots }) {
  const url = SITE + path;
  const current = NAV.find(([href]) => path.startsWith(href) || (href === 'shop/' && /^(collections|stickers)\//.test(path)));
  const fullTitle = path === '' ? title : `${title} | One2Mini`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${robots ? `<meta name="robots" content="${robots}">` : ''}
<meta property="og:site_name" content="One2Mini">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#68a9a1">
<link rel="icon" type="image/png" href="${root}assets/img/brand/favicon.png">
<link rel="apple-touch-icon" href="${root}assets/img/brand/apple-touch-icon.png">
<link rel="preload" href="${root}assets/fonts/bagel-fat-one.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/styles.css">
<script>document.documentElement.classList.add('js')</script>
${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-in">
    <a class="brand" href="${root}"><img src="${root}assets/img/brand/mark-160.webp" alt="" width="52" height="52">One2Mini</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul>${NAV.map(([href, label]) => `<li><a href="${root}${href}"${current && current[0] === href ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <img src="${root}assets/img/brand/mark-160.webp" alt="One2Mini logo" width="76" height="76" loading="lazy">
        <p>You could never have one 2 mini!</p>
      </div>
      <div>
        <h2>Shop</h2>
        <ul>
          <li><a href="${root}shop/">All stickers</a></li>
          ${everyday.map((c) => `<li><a href="${root}collections/${c.slug}/">${esc(c.name)}</a></li>`).join('')}
          <li><a href="${root}otttis/">Baby Dragon Otttis</a></li>
        </ul>
      </div>
      <div>
        <h2>Help</h2>
        <ul>
          <li><a href="${root}about/">About us</a></li>
          <li><a href="${root}faq/">Shipping and FAQ</a></li>
          <li><a href="${root}contact/">Contact and custom orders</a></li>
          <li><a href="${root}privacy/">Privacy</a></li>
        </ul>
      </div>
    </div>
    <p class="legal">© ${new Date().getFullYear()} One2Mini Publishing LLC. Made in Orlando, Florida.</p>
  </div>
</footer>
<script>
(function () {
  var b = document.querySelector('.nav-toggle'), n = document.getElementById('site-nav');
  b.addEventListener('click', function () {
    var open = n.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
    b.textContent = open ? 'Close' : 'Menu';
  });
})();
</script>
</body>
</html>
`;
}

const pages = [];
function add(path, make) {
  const depth = path.split('/').filter(Boolean).length;
  const root = '../'.repeat(depth);
  pages.push({ path, html: layout({ path, root, ...make(root) }) });
}

// Home
add('', (root) => {
  const featured = products.filter((p) => p.featured);
  return {
    title: 'One2Mini | Small-batch stickers and the Baby Dragon Otttis coloring book',
    description: 'Small-batch vinyl stickers from a cozy home studio in Orlando, Florida, plus a coloring book that teaches kids how money grows.',
    schema: {
      '@context': 'https://schema.org', '@type': 'Organization', name: 'One2Mini', url: SITE,
      logo: `${SITE}assets/img/brand/logo.png`, sameAs: [ETSY_SHOP],
    },
    body: `
<section class="hero">
  <div class="wrap hero-in">
    <div>
      <h1>You could never have one 2 mini!</h1>
      <p class="lede">Small-batch stickers from a cozy home studio in Florida, and a coloring book that teaches kids how money grows.</p>
      <div class="btn-row">
        <a class="btn" href="${root}shop/">Shop stickers</a>
        <a class="btn alt" href="${root}otttis/">Meet Baby Dragon Otttis</a>
      </div>
    </div>
    <div class="pile" aria-hidden="true">
      <img src="${root}assets/img/stickers/4392540996-480.webp" alt="" width="480" height="600">
      <img src="${root}assets/img/stickers/4426637998-480.webp" alt="" width="480" height="600">
      <img src="${root}assets/img/stickers/4562365505-480.webp" alt="" width="480" height="600">
      ${SPARKLE('a')}${SPARKLE('b')}
    </div>
  </div>
</section>
<div class="strip"><ul><li>Made in small batches</li><li>Rated 5 stars on Etsy</li><li>Custom requests welcome</li></ul></div>

<section class="section"><div class="wrap">
  <div class="section-head"><h2>Find your sticker people</h2></div>
  <div class="stamps">${everyday.map((c) => stamp(root, c)).join('')}</div>
  <p class="grownup-note">Grown-up reader? <a href="${root}collections/${spicy.slug}/">Visit The Spicy Shelf (18+)</a></p>
</div></section>

<section class="band-otttis section"><div class="wrap band-in">
  <img class="book-cover" src="${root}assets/img/book/cover-440.webp" alt="Cover of Baby Dragon Otttis and His Growing Hoard" width="440" height="569" loading="lazy">
  <div>
    <span class="eyebrow">New coloring book, ages 4 to 9</span>
    <h2>Baby Dragon Otttis and His Growing Hoard</h2>
    <p class="lede">A forest adventure that teaches children the difference between treasures that grow and things that shrink a hoard, one crayon at a time.</p>
    <a class="btn sun" href="${root}otttis/">See the book</a>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <div class="section-head"><h2>A few favorites</h2><a href="${root}shop/">See all stickers</a></div>
  ${grid(root, featured)}
</div></section>

<section class="section" style="background:var(--lilac-soft)"><div class="wrap">
  <div class="section-head"><h2>Kind words</h2></div>
  ${quotes(reviews)}
</div></section>

<section class="section"><div class="wrap split">
  <div>
    <h2>It all started with an idea</h2>
    <p>One2Mini began as a plan for a beverage truck. Life had other ideas. Today it is a cozy home studio where Destinee designs and cuts her stickers in small batches.</p>
    <div class="btn-row"><a class="btn alt" href="${root}about/">Read our story</a><a class="btn alt" href="${root}contact/">Request something custom</a></div>
  </div>
  <img class="photo" src="${root}assets/img/stickers/4427112631-960.webp" alt="${esc(byId('4427112631').alt)}" width="960" height="1200" loading="lazy">
</div></section>`,
  };
});

// All stickers
const chips = (root, active) => `<ul class="chips">
  <li><a href="${root}shop/"${active === 'all' ? ' aria-current="page"' : ''}>All stickers</a></li>
  ${collections.map((c) => `<li><a href="${root}collections/${c.slug}/"${active === c.slug ? ' aria-current="page"' : ''}>${esc(c.name)}${c.adult ? ' (18+)' : ''}</a></li>`).join('')}
</ul>`;

add('shop/', (root) => ({
  title: 'All stickers',
  description: 'Browse One2Mini stickers: book lovers, spooky ghosts, Florida wildlife and more. Laminated vinyl, made in small batches.',
  body: `
<section class="page-head"><div class="wrap">
  <h1>All stickers</h1>
  <p class="lede">Printed on premium vinyl, finished with a glossy laminate, and made in small batches. Tap any sticker for sizes and details.</p>
</div></section>
<section class="section"><div class="wrap">
  ${chips(root, 'all')}
  ${grid(root, products.filter((p) => !collectionOf(p).adult))}
</div></section>`,
}));

// Collections
for (const c of collections) {
  add(`collections/${c.slug}/`, (root) => ({
    title: c.name,
    description: `${c.short} ${c.intro}`,
    robots: c.adult ? 'noindex' : undefined,
    body: `
<section class="page-head"><div class="wrap">
  <p class="crumbs"><a href="${root}shop/">All stickers</a> / ${esc(c.name)}</p>
  <h1>${esc(c.name)}</h1>
  <p class="lede">${esc(c.intro)}</p>
</div></section>
<section class="section"><div class="wrap">
  ${c.adult ? '<p class="notice"><strong>For adults.</strong> This collection has mature humor for romance readers, so it is kept apart from the rest of the shop.</p>' : ''}
  ${chips(root, c.slug)}
  ${grid(root, inCollection(c.slug))}
</div></section>`,
  }));
}

// Sticker pages
for (const p of products) {
  const c = collectionOf(p);
  add(`stickers/${p.slug}/`, (root) => {
    const related = inCollection(c.slug).filter((x) => x.id !== p.id).slice(0, 4);
    return {
      title: p.name,
      description: `${p.blurb} ${money(p.price)} from One2Mini.`,
      image: `assets/img/stickers/${p.id}-960.webp`,
      robots: c.adult ? 'noindex' : undefined,
      schema: {
        '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.blurb,
        image: `${SITE}assets/img/stickers/${p.id}-960.webp`, brand: { '@type': 'Brand', name: 'One2Mini' },
        offers: { '@type': 'Offer', url: p.url, price: p.price.toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
      },
      body: `
<section class="section"><div class="wrap">
  <p class="crumbs"><a href="${root}shop/">All stickers</a> / <a href="${root}collections/${c.slug}/">${esc(c.name)}</a> / ${esc(p.name)}</p>
  <div class="product">
    <div class="product-photo"><img src="${root}assets/img/stickers/${p.id}-960.webp" alt="${esc(p.alt)}" width="960" height="1200"></div>
    <div>
      <h1>${esc(p.name)}</h1>
      <p class="price">${money(p.price)}</p>
      <p class="lede">${esc(p.blurb)}</p>
      <a class="btn" href="${p.url}" rel="noopener">Buy on Etsy</a>
      <dl class="specs">
        ${p.pack ? `<div><dt>In the set</dt><dd>${esc(p.pack)}</dd></div>` : ''}
        <div><dt>Size</dt><dd>${esc(p.size)}</dd></div>
        <div><dt>Finish</dt><dd>${esc(p.finish)}</dd></div>
        <div><dt>Made</dt><dd>To order, in small batches</dd></div>
        <div><dt>Care</dt><dd>Water resistant. Hand wash only.</dd></div>
      </dl>
      ${p.note ? `<p class="fine">${esc(p.note)}</p>` : ''}
      <p class="fine">Checkout is handled by Etsy. Orders ship in 1 to 2 business weeks. <a href="${root}faq/">Shipping details</a></p>
    </div>
  </div>
</div></section>
${related.length ? `<section class="section" style="padding-top:0"><div class="wrap">
  <div class="section-head"><h2>More from ${esc(c.name)}</h2></div>
  ${grid(root, related)}
</div></section>` : ''}`,
    };
  });
}

// Otttis
add('otttis/', (root) => ({
  title: 'Baby Dragon Otttis and His Growing Hoard',
  description: 'A coloring adventure book that teaches children ages 4 to 9 the difference between assets and liabilities, through the story of a baby dragon.',
  image: 'assets/img/book/cover-800.webp',
  schema: {
    '@context': 'https://schema.org', '@type': 'Book', name: 'Baby Dragon Otttis and His Growing Hoard',
    author: { '@type': 'Person', name: 'Sunnee del Rae' }, publisher: { '@type': 'Organization', name: 'One2Mini Publishing LLC' },
    isbn: '9798997617011', numberOfPages: 82, datePublished: '2026-09-08', bookFormat: 'https://schema.org/Paperback',
    image: `${SITE}assets/img/book/cover-800.webp`, typicalAgeRange: '4-9',
    offers: { '@type': 'Offer', url: AMAZON_BOOK, price: '10.97', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
  },
  body: `
<section class="otttis-hero section"><div class="wrap band-in">
  <img class="book-cover" src="${root}assets/img/book/cover-800.webp" alt="Cover of Baby Dragon Otttis and His Growing Hoard, showing a teal baby dragon sitting on gold coins" width="800" height="1034">
  <div>
    <span class="eyebrow">A coloring adventure book</span>
    <h1>Baby Dragon Otttis and His Growing Hoard</h1>
    <p class="lede">What if children learned the money lessons most adults wish they had learned early, from a baby dragon?</p>
    <p class="price">$10.97</p>
    <a class="btn" href="${AMAZON_BOOK}" rel="noopener">Buy on Amazon</a>
    <p class="fine" style="margin-top:12px">By Sunnee del Rae. Published by One2Mini Publishing LLC.</p>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <ul class="facts">
    <li><b>40</b>single-sided coloring pages</li>
    <li><b>4 to 9</b>years old</li>
    <li><b>8.5 x 11</b>inch paperback</li>
    <li><b>0</b>screens required</li>
  </ul>
</div></section>

<section class="section" style="background:var(--lilac-soft)"><div class="wrap">
  <div class="section-head"><h2>The big idea, made small</h2></div>
  <p class="lede" style="max-width:38em">Otttis loves his treasure, but he does not know how to make it grow. His friends in the forest show him the difference.</p>
  <div class="grow-gone">
    <div class="jar"><h3>Treasures that grow</h3><p>Assets add to a hoard over time. In the story, these are the treasures worth keeping.</p></div>
    <div class="jar gone"><h3>Things that shrink it</h3><p>Liabilities quietly take from a hoard. Otttis learns to spot them, and so do your little ones.</p></div>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <div class="section-head"><h2>Who Otttis meets</h2></div>
  <ul class="cast">
    <li><h3>The Elder Dragon</h3><p>Teaches Otttis the lesson that sets the whole story in motion.</p></li>
    <li><h3>Mr. Squirrel</h3><p>One of the forest friends who brings the story to life.</p></li>
    <li><h3>Ms. Owl</h3><p>Another companion to meet, and to color, along the way.</p></li>
  </ul>
</div></section>

<section class="section" style="background:var(--teal-soft)"><div class="wrap">
  <div class="section-head"><h2>What families are saying</h2></div>
  ${quotes([
    { text: 'My 5 year-old son absolutely LOVES this book!', who: 'Verified purchase', where: 'on Amazon' },
    { text: 'It\'s a great way to read about growing your money with a great story', who: 'Verified purchase', where: 'on Amazon' },
  ])}
</div></section>

<section class="section"><div class="wrap split">
  <div>
    <h2>A screen-free afternoon that teaches something</h2>
    <p>Children color their way through Otttis's journey and pick up the basics of financial literacy without it ever feeling like a lesson. It works at the kitchen table, in the car, or as part of a homeschool day.</p>
    <a class="btn" href="${AMAZON_BOOK}" rel="noopener">Get your copy on Amazon</a>
  </div>
  <img class="photo" src="${root}assets/img/book/back-600.webp" alt="Back cover of the book, with Otttis standing beside jars labeled Grow and Gone" width="600" height="776" loading="lazy">
</div></section>`,
}));

// About
add('about/', (root) => ({
  title: 'About us',
  description: 'One2Mini is a cozy home studio in Orlando, Florida, started by Destinee and her husband. Meet the people and the story behind the stickers.',
  body: `
<section class="page-head teal"><div class="wrap">
  <h1>Hi, I'm Destinee.</h1>
  <p class="lede">One2Mini is my cozy home studio in Orlando, Florida, and it all started with an idea.</p>
</div></section>
<section class="section"><div class="wrap split">
  <div>
    <h2>From beverage truck to sticker studio</h2>
    <p>My husband and I started One2Mini in 2024 with a plan for a beverage truck. Life had other plans.</p>
    <p>I love my 9-to-5, but it isn't very creative, and I had been feeling stuck. One day my husband asked why I didn't try making stickers and small crafts as a creative outlet. I wasn't sure I could do it. I tried anyway, and I'm so glad I did.</p>
    <p>Now every sticker is designed and cut right here at home, in small batches, with a lot of care.</p>
  </div>
  <img class="photo" src="${root}assets/img/stickers/4392540996-960.webp" alt="${esc(byId('4392540996').alt)}" width="960" height="1200" loading="lazy">
</div></section>
<section class="section" style="background:var(--lilac-soft)"><div class="wrap split">
  <img class="photo" src="${root}assets/img/stickers/4562365505-960.webp" alt="${esc(byId('4562365505').alt)}" width="960" height="1200" loading="lazy">
  <div>
    <h2>Florida through and through</h2>
    <p>I'm a Floridian, born and raised. Walt Disney World and the Everglades were my playground growing up, and you can see both in what I make: a little magic, a little wild.</p>
    <p>These days you'll find me outside with my husband, or cuddling with our two kitties, Allee and Bonnee.</p>
  </div>
</div></section>
<section class="section"><div class="narrow" style="text-align:center">
  <h2>What's in the name?</h2>
  <p class="lede">Because you could never have one 2 mini! Little things make people happy, and we think the world can use a few more of them.</p>
  <div class="btn-row" style="justify-content:center"><a class="btn" href="${root}shop/">Shop stickers</a><a class="btn alt" href="${root}contact/">Say hello</a></div>
</div></section>`,
}));

// Contact
add('contact/', (root) => ({
  title: 'Contact and custom orders',
  description: 'Questions, order help or a custom sticker idea? Here is how to reach One2Mini.',
  body: `
<section class="page-head"><div class="wrap">
  <h1>Let's talk</h1>
  <p class="lede">Have an idea, a question, or a sticker you wish existed? I'd love to hear from you.</p>
</div></section>
<section class="section"><div class="wrap">
  <div class="routes">
    <div class="route"><h2 style="font-size:1.5rem">Custom orders</h2><p>Open to custom requests. Tell me your idea and I'll let you know what's possible. On the shop page, choose Request Custom Order.</p><a class="btn" href="${ETSY_SHOP}" rel="noopener">Start a custom order</a></div>
    <div class="route"><h2 style="font-size:1.5rem">Sticker orders</h2><p>Questions about an order, tracking or rush shipping? Open the shop page and choose Contact to message me on Etsy.</p><a class="btn alt" href="${ETSY_SHOP}" rel="noopener">Message on Etsy</a></div>
    <div class="route"><h2 style="font-size:1.5rem">The Otttis book</h2><p>Book orders are handled by Amazon, including delivery and returns.</p><a class="btn alt" href="${AMAZON_BOOK}" rel="noopener">View on Amazon</a></div>
  </div>
  <p class="muted" style="margin-top:28px">Based in Orlando, Florida. Have a quick question? The <a href="${root}faq/">FAQ</a> may already have the answer.</p>
</div></section>`,
}));

// FAQ
const faqs = [
  ['How do I buy a sticker?', 'Every sticker page has a Buy on Etsy button. Checkout, payment and order tracking all happen safely through Etsy.'],
  ['How do I buy the Otttis book?', 'The book is sold through Amazon, which handles shipping and returns.'],
  ['How long until my order ships?', 'Stickers are made to order and ship in 1 to 2 business weeks. Rush shipping is available on request, so send a message before you order.'],
  ['What does shipping cost?', 'Your shipping cost is shown at Etsy checkout before you pay.'],
  ['Will I get tracking?', 'Orders of $35 or more include tracking. Smaller orders ship by USPS without tracking. If you would like tracking, just send a message.'],
  ['Are the stickers waterproof?', 'They are water resistant, not waterproof. They are great on bottles and laptops, but please hand wash and keep them out of the dishwasher, standing water and long days in the sun.'],
  ['What are they made of?', 'Most are printed on premium vinyl sticker paper with a glossy laminate for durability. Colors can vary slightly by screen and because each batch is made by hand.'],
  ['Can I request a custom design?', 'Yes. Send your idea through the <a href="../contact/">contact page</a>.'],
  ['Can I cancel an order?', 'Yes, you can request a cancellation within 24 hours of purchase.'],
  ['What about returns?', 'Return and exchange eligibility is listed on each item on Etsy.'],
  ['Do you ship outside the U.S.?', 'Please send a message to check. Buyers outside the U.S. may need to pay customs or import fees on delivery.'],
  ['Is any of the art made with AI?', 'The Florida Wildlife Oktoberfest artwork was created with the assistance of AI and refined through creative direction. We note this on the sticker page.'],
];

add('faq/', () => ({
  title: 'Shipping and FAQ',
  description: 'Shipping times, tracking, sticker care, custom orders and cancellations at One2Mini.',
  schema: {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
  },
  body: `
<section class="page-head teal"><div class="wrap">
  <h1>Shipping and FAQ</h1>
  <p class="lede">The short answers to the things people ask most.</p>
</div></section>
<section class="section"><div class="narrow faq">
  ${faqs.map(([q, a], i) => `<details${i < 3 ? ' open' : ''}><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}
</div></section>`,
}));

// Privacy
add('privacy/', (root) => ({
  title: 'Privacy',
  description: 'This site does not collect personal information. Orders are handled by Etsy and Amazon.',
  body: `
<section class="page-head"><div class="wrap"><h1>Privacy</h1></div></section>
<section class="section"><div class="narrow prose">
  <p class="lede">This website does not ask for personal information, set tracking cookies or run ads.</p>
  <h2>Orders and messages</h2>
  <p>When you buy or send a message, you leave this site for Etsy or Amazon. Their privacy policies apply to anything you share there.</p>
  <h2>Hosting</h2>
  <p>This site is hosted on GitHub Pages. GitHub may keep basic technical records, such as IP addresses, to keep the service secure.</p>
  <h2>Questions</h2>
  <p>Reach us through the <a href="${root}contact/">contact page</a>.</p>
</div></section>`,
}));

// Write everything
for (const { path, html } of pages) {
  const file = join(OUT, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// The 404 page can appear at any depth, so it needs absolute links.
const notFound = layout({
  path: '404.html', root: '/one2mini/', title: 'Page not found', robots: 'noindex',
  description: 'This page could not be found.',
  body: `<section class="section"><div class="narrow" style="text-align:center">
  <h1>This page ghosted us</h1>
  <p class="lede">We could not find what you were looking for.</p>
  <div class="btn-row" style="justify-content:center"><a class="btn" href="/one2mini/">Go home</a><a class="btn alt" href="/one2mini/shop/">Shop stickers</a></div>
</div></section>`,
});
writeFileSync(join(OUT, '404.html'), notFound);

mkdirSync(join(OUT, 'assets/css'), { recursive: true });
copyFileSync(join(ROOT, 'src/styles.css'), join(OUT, 'assets/css/styles.css'));
writeFileSync(join(OUT, '.nojekyll'), '');

const indexable = pages.filter(({ html }) => !html.includes('name="robots"'));
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map(({ path }) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);

console.log(`Built ${pages.length + 1} pages, ${indexable.length} in the sitemap.`);
