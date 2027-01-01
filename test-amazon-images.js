const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, 'workers', 'amazon-images', 'index.mjs')));
const asins = Array.from({ length: 12 }, (_, i) => `B0000000${String(i).padStart(2, '0')}`);
const env = {
  AMAZON_CREDENTIAL_ID: 'id',
  AMAZON_CREDENTIAL_SECRET: 'secret',
  ASSETS: { fetch: async () => new Response(asins.map(a => `<h3><a href="https://www.amazon.com/dp/${a}?tag=danreither-20">x</a></h3>`).join('')) }
};
const call = async (worker, query, environment = env) => {
  const pending = [];
  const response = await worker.fetch(new Request(`https://danreither.win/api/amazon-images${query}`), environment, { waitUntil: p => pending.push(p) });
  await Promise.all(pending);
  return response;
};

test('Amazon photo endpoint batches the page products and caches under 24 hours', async t => {
  const { default: worker } = await load();
  const store = new Map();
  const lookups = [];
  global.caches = { default: { match: async k => store.get(k.url)?.clone(), put: async (k, r) => { store.set(k.url, r); } } };
  t.mock.method(global, 'fetch', async (url, init) => {
    if (url.includes('/auth/')) return Response.json({ access_token: 't', expires_in: 3600 });
    const { itemIds } = JSON.parse(init.body);
    lookups.push(itemIds);
    return Response.json({ itemsResult: { items: [
      { asin: itemIds[0], images: { primary: { large: { url: 'https://m.media-amazon.com/images/I/a.jpg' } } } },
      { asin: itemIds[1], images: { primary: { large: { url: 'https://elsewhere.example/b.jpg' } } } }
    ] } });
  });

  assert.equal((await call(worker, '?batch=1', { ASSETS: env.ASSETS })).status, 503);
  assert.equal((await call(worker, '?batch=x')).status, 400);
  assert.equal((await call(worker, '?batch=9')).status, 404);
  const first = await (await call(worker, '?batch=1')).json();
  assert.deepEqual(Object.keys(first.images), [asins[10]]);
  assert.deepEqual(await (await call(worker, '?batch=1')).json(), first);
  assert.deepEqual(lookups, [asins.slice(10)]);
  const maxAge = Number([...store.values()][0].headers.get('Cache-Control').match(/max-age=(\d+)/)[1]);
  assert.ok(maxAge < 86400);
});
