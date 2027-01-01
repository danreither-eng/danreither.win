// Serves Amazon product image links for amazon-finds.html through the Creators API.
// Needs the AMAZON_CREDENTIAL_ID and AMAZON_CREDENTIAL_SECRET secrets. Images are
// only linked, never stored, and links are cached for under 24 hours as Amazon requires.
const TOKEN_URL = 'https://api.amazon.com/auth/o2/token';
const ITEMS_URL = 'https://creatorsapi.amazon/catalog/v1/getItems';
const MARKETPLACE = 'www.amazon.com';
const PARTNER_TAG = 'danreither-20';
const BATCH_SIZE = 10;
const CACHE_SECONDS = 23 * 60 * 60;

let token;

const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

async function accessToken(env) {
  if (token && token.expires > Date.now()) return token.value;
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: env.AMAZON_CREDENTIAL_ID,
      client_secret: env.AMAZON_CREDENTIAL_SECRET,
      scope: 'creatorsapi::default'
    })
  });
  if (!response.ok) throw new Error(`Amazon sign-in failed (${response.status})`);
  const data = await response.json();
  token = { value: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

// The product list comes from the page itself, so callers can't request arbitrary items.
async function pageAsins(env, origin) {
  const page = await env.ASSETS.fetch(new URL('/amazon-finds', origin));
  if (!page.ok) throw new Error(`Product page unavailable (${page.status})`);
  const links = (await page.text()).matchAll(/<h3><a href="https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})/g);
  return [...new Set([...links].map(match => match[1]))];
}

async function productImages(request, env, ctx) {
  const url = new URL(request.url);
  if (request.method !== 'GET') return reply({ error: 'Method not allowed' }, 405);
  if (!env.AMAZON_CREDENTIAL_ID || !env.AMAZON_CREDENTIAL_SECRET) return reply({ error: 'Not configured' }, 503);

  const batch = url.searchParams.get('batch') || '';
  if (!/^\d{1,3}$/.test(batch)) return reply({ error: 'Invalid batch' }, 400);

  const key = new Request(`${url.origin}/api/amazon-images?batch=${Number(batch)}`);
  const cached = await caches.default.match(key);
  if (cached) return reply(await cached.json());

  const ids = (await pageAsins(env, url.origin)).slice(batch * BATCH_SIZE, (Number(batch) + 1) * BATCH_SIZE);
  if (!ids.length) return reply({ error: 'Unknown batch' }, 404);

  const response = await fetch(ITEMS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await accessToken(env)}`,
      'Content-Type': 'application/json',
      'x-marketplace': MARKETPLACE
    },
    body: JSON.stringify({
      partnerTag: PARTNER_TAG,
      marketplace: MARKETPLACE,
      itemIds: ids,
      itemIdType: 'ASIN',
      resources: ['images.primary.large']
    })
  });
  if (!response.ok) throw new Error(`Amazon item lookup failed (${response.status})`);
  const data = await response.json();

  const images = {};
  for (const item of data.itemsResult?.items || []) {
    const image = item.images?.primary?.large?.url;
    if (image?.startsWith('https://m.media-amazon.com/')) images[item.asin] = { url: image };
  }
  ctx.waitUntil(caches.default.put(key, Response.json({ images }, {
    headers: { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` }
  })));
  return reply({ images });
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname !== '/api/amazon-images') return env.ASSETS.fetch(request);
    try {
      return await productImages(request, env, ctx);
    } catch (error) {
      console.error(error.message);
      return reply({ error: 'Amazon photos are unavailable' }, 502);
    }
  }
};
