// Shared helpers for talking to Etsy's Open API v3 as the One2Mini seller app.
//
// Secrets never live in this repo (it's public). They sit on each Mac in
// ~/.config/one2mini/:
//   etsy-app.json    app keystring, shared secret, redirect URI (from the Etsy developer dashboard)
//   etsy-token.json  the shop's OAuth tokens, written by connect.mjs and refreshed automatically

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const CONFIG_DIR = join(homedir(), '.config', 'one2mini');
const APP_FILE = join(CONFIG_DIR, 'etsy-app.json');
const TOKEN_FILE = join(CONFIG_DIR, 'etsy-token.json');

export const API = 'https://api.etsy.com/v3/application';
export const TOKEN_URL = 'https://api.etsy.com/v3/public/oauth/token';

export async function loadApp() {
  try {
    return JSON.parse(await readFile(APP_FILE, 'utf8'));
  } catch {
    throw new Error(`Missing ${APP_FILE}. Copy the keystring and shared secret from etsy.com/developers/your-apps.`);
  }
}

export async function loadToken() {
  try {
    return JSON.parse(await readFile(TOKEN_FILE, 'utf8'));
  } catch {
    throw new Error('The shop is not connected yet. Run: node tools/etsy/connect.mjs');
  }
}

export async function saveToken(tok) {
  await mkdir(CONFIG_DIR, { recursive: true, mode: 0o700 });
  await writeFile(TOKEN_FILE, JSON.stringify(tok, null, 2) + '\n', { mode: 0o600 });
}

// Etsy requires "keystring:shared_secret" in x-api-key (since Feb 2026).
export const apiKey = (app) => `${app.keystring}:${app.shared_secret}`;

// Turn an OAuth token response into what we store, with an absolute expiry.
export function tokenRecord(json, extra = {}) {
  return {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: Date.now() + (json.expires_in - 60) * 1000,
    ...extra,
  };
}

async function refresh(app, tok) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: app.keystring,
      refresh_token: tok.refresh_token,
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Etsy token refresh failed (${res.status}): ${JSON.stringify(json)}`);
  const next = tokenRecord(json, { user_id: tok.user_id, shop_id: tok.shop_id, scopes: tok.scopes });
  await saveToken(next);
  return next;
}

// Authenticated GET against the Etsy API. Refreshes the token when it has expired.
export async function etsyGet(path, params = {}) {
  const app = await loadApp();
  let tok = await loadToken();
  if (Date.now() >= tok.expires_at) tok = await refresh(app, tok);

  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, v);

  const res = await fetch(url, {
    headers: { 'x-api-key': apiKey(app), authorization: `Bearer ${tok.access_token}` },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Etsy ${path} failed (${res.status}): ${JSON.stringify(json)}`);
  return json;
}

// Fetch every page of a paginated Etsy collection.
export async function etsyGetAll(path, params = {}, max = 2000) {
  const out = [];
  for (let offset = 0; out.length < max; offset += 100) {
    const page = await etsyGet(path, { ...params, limit: 100, offset });
    out.push(...page.results);
    if (page.results.length < 100) break;
  }
  return out;
}

export async function shopId() {
  return (await loadToken()).shop_id;
}
