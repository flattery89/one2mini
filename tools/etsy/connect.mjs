// One-time: connect the One2Mini Etsy shop to the seller app.
//
//   node tools/etsy/connect.mjs
//
// Prints an Etsy link. Open it while signed in as the shop owner and click
// "Allow access". Etsy sends the browser back to a tiny server this script
// runs on localhost:3003, which trades the code for tokens and saves them to
// ~/.config/one2mini/etsy-token.json. After that, reports run unattended and
// the token refreshes itself.

import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { loadApp, saveToken, tokenRecord, apiKey, API, TOKEN_URL } from './lib.mjs';

// Read-only access: listings, orders/receipts, shop details.
const SCOPES = ['listings_r', 'transactions_r', 'shops_r'];

const app = await loadApp();
const redirect = new URL(app.redirect_uri);
const b64url = (buf) => buf.toString('base64url');
const verifier = b64url(randomBytes(32));
const challenge = b64url(createHash('sha256').update(verifier).digest());
const state = b64url(randomBytes(16));

const authUrl = new URL('https://www.etsy.com/oauth/connect');
authUrl.search = new URLSearchParams({
  response_type: 'code',
  redirect_uri: app.redirect_uri,
  scope: SCOPES.join(' '),
  client_id: app.keystring,
  state,
  code_challenge: challenge,
  code_challenge_method: 'S256',
});

const page = (title, body) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title>` +
  `<body style="font:18px system-ui;max-width:560px;margin:80px auto;padding:0 16px">` +
  `<h1>${title}</h1><p>${body}</p></body>`;

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect.origin);
  if (url.pathname !== redirect.pathname) { res.writeHead(404).end(); return; }

  const send = (code, title, body) => {
    res.writeHead(code, { 'content-type': 'text/html; charset=utf-8' }).end(page(title, body));
  };

  try {
    if (url.searchParams.get('error')) throw new Error(url.searchParams.get('error_description') || url.searchParams.get('error'));
    if (url.searchParams.get('state') !== state) throw new Error('State mismatch; start again.');

    const tokRes = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: app.keystring,
        redirect_uri: app.redirect_uri,
        code: url.searchParams.get('code'),
        code_verifier: verifier,
      }),
    });
    const tokJson = await tokRes.json();
    if (!tokRes.ok) throw new Error(`Token exchange failed (${tokRes.status}): ${JSON.stringify(tokJson)}`);

    // Access tokens are "<user_id>.<token>"; look up the shop that user owns.
    const userId = tokJson.access_token.split('.')[0];
    const headers = { 'x-api-key': apiKey(app), authorization: `Bearer ${tokJson.access_token}` };
    const shopRes = await fetch(`${API}/users/${userId}/shops`, { headers });
    const shop = await shopRes.json();
    if (!shopRes.ok || !shop.shop_id) throw new Error(`Could not find the shop (${shopRes.status}): ${JSON.stringify(shop)}`);

    await saveToken(tokenRecord(tokJson, { user_id: Number(userId), shop_id: shop.shop_id, scopes: SCOPES }));
    send(200, 'Connected ✓', `${shop.shop_name} is connected. You can close this tab.`);
    console.log(`Connected shop ${shop.shop_name} (id ${shop.shop_id}).`);
  } catch (err) {
    send(500, 'Connection failed', String(err.message));
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    setTimeout(() => server.close(), 200);
  }
});

server.listen(Number(redirect.port), redirect.hostname, () => {
  console.log('Open this link signed in as the shop owner and click "Allow access":\n');
  console.log(authUrl.toString() + '\n');
  console.log(`Waiting on ${app.redirect_uri} ...`);
});
