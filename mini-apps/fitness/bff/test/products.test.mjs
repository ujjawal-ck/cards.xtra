import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/proxy.js';
import { gramsOf, shelvesFromStats } from '../src/products.js';

const CONFIG = {
  ckBaseUrl: 'https://ck.test/v1',
  ckApiKey: 'ck-key',
  ckAppVersion: '4.9',
  ckBasicUser: '',
  ckBasicPass: '',
  productBaseUrl: 'http://products.test:9000',
  productApiKey: 'SECRET-PRODUCT-KEY',
  productShelfTerms: '',
};

function setup(script, extra = {}) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const r = script(String(url), init);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status ?? 200, headers: { 'content-type': 'application/json' } });
  };
  const handle = createApp({ config: { ...CONFIG, ...extra }, fetchImpl, log: () => {} });
  const get = (path) => handle(new Request(`http://bff.test${path}`, { method: 'GET', headers: { authorization: 'Bearer user-token', cookie: 'a=b' } }));
  return { get, calls, handle };
}

const ROW = {
  partner: 'Flipkart', product_id: 'ABC123', name: 'Whey 1 kg', brand: 'Acme', price: 2000, mrp: 2500,
  discount_percent: 20, in_stock: 1, seller: 'X', rating: 4.4, rating_count: 100, net_quantity: '1 kg',
  category_path: 'Health > Nutrition > Protein', source_url: 'https://www.flipkart.com/p/x', scraped_at: '2026-11-29 10:00:00',
};

test('grams are parsed from the pack size, never guessed', () => {
  assert.equal(gramsOf('1 kg'), 1000);
  assert.equal(gramsOf('2.27 kg'), 2270);
  assert.equal(gramsOf('250 g'), 250);
  assert.equal(gramsOf('60 Tablets'), null);
  assert.equal(gramsOf('100 ml'), null);
  assert.equal(gramsOf(undefined), null);
});

test('shelves come from the scraped search terms, filtered by the allow-list', () => {
  const stats = { clean: { by_query: [{ search_query: 'mobile', products: 10 }, { search_query: 'Whey Protein', products: 5 }, { search_query: 'empty', products: 0 }] } };
  assert.deepEqual(shelvesFromStats(stats, null).map((s) => s.id), ['mobile', 'whey protein']);
  assert.deepEqual(shelvesFromStats(stats, ['whey protein']).map((s) => s.id), ['whey protein']);
});

test('a list is trimmed, priced per 100 g and cacheable; the key is only a header', async () => {
  const { get, calls } = setup(() => ({ body: { total: 41, items: [ROW] } }));
  const res = await get('/products?shelf=whey%20protein&limit=20');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /s-maxage=900/);
  assert.equal(res.headers.get('x-contract'), 'products-v1');
  const body = await res.json();
  assert.equal(body.data[0].id, 'flipkart:ABC123');
  assert.equal(body.data[0].pricePer100g, 200);
  assert.deepEqual(body.data[0].categoryPath, ['Health', 'Nutrition', 'Protein']);
  assert.equal(body.meta.hasMore, true);
  // upstream call: key in header only, nothing from the user forwarded
  assert.equal(calls[0].init.headers['x-api-key'], 'SECRET-PRODUCT-KEY');
  assert.ok(!calls[0].url.includes('SECRET-PRODUCT-KEY'));
  assert.ok(!('authorization' in calls[0].init.headers) && !('cookie' in calls[0].init.headers));
  assert.match(calls[0].url, /query=whey\+protein/);
});

test('unknown parameters, bad sorts and bad numbers are rejected before any upstream call', async () => {
  const { get, calls } = setup(() => ({ body: {} }));
  for (const q of ['?key=abc', '?fields=password', '?sort=price;drop', '?min_price=abc', '?partner=../../etc', '?q=<script>']) {
    const res = await get('/products' + q);
    assert.equal(res.status, 400, q);
  }
  assert.equal(calls.length, 0);
});

test('limit is capped at 50', async () => {
  const { get, calls } = setup(() => ({ body: { items: [] } }));
  await get('/products?limit=500');
  assert.match(calls[0].url, /limit=50/);
});

test('a product detail carries images, offers and specs; history is oldest first', async () => {
  const detail = { items: [{ ...ROW, ingredients: null, key_actives: [], claims: ['x'], record: { media: { images: ['https://img/1.jpg', 'http://bad/2.jpg'] }, offers: [{ type: 'bank', text: 'Axis', discount_amount: 31 }], specs: { General: { Brand: 'Acme' } } } }] };
  const hist = { items: [{ scraped_at: '2026-11-27', price: 181, mrp: 325, in_stock: 1 }, { scraped_at: '2026-11-17', price: 205, mrp: 325, in_stock: 1 }] };
  const { get } = setup((url) => ({ body: url.includes('/raw/') ? hist : detail }));
  const d = await (await get('/products/flipkart/ABC123')).json();
  assert.deepEqual(d.data.images, ['https://img/1.jpg']);
  assert.equal(d.data.offers[0].discountAmount, 31);
  assert.equal(d.data.specs.General.Brand, 'Acme');
  const h = await (await get('/products/flipkart/ABC123/history')).json();
  assert.deepEqual(h.data.map((p) => p.price), [205, 181]);
});

test('an unknown product is 404; an upstream failure never leaks details', async () => {
  const a = setup(() => ({ status: 404, body: {} }));
  assert.equal((await a.get('/products/flipkart/NOPE1')).status, 404);
  const b = setup(() => ({ status: 500, body: { error: 'database said: secret detail' } }));
  const res = await b.get('/products?shelf=x');
  assert.equal(res.status, 502);
  assert.ok(!JSON.stringify(await res.json()).includes('secret'));
});

test('without server config, products say so (503) and health reports it', async () => {
  const { get, handle } = setup(() => ({ body: {} }), { productApiKey: '' });
  assert.equal((await get('/products')).status, 503);
  const h = await (await handle(new Request('http://bff.test/health'))).json();
  assert.equal(h.products, false);
});

test('products are read-only', async () => {
  const { handle } = setup(() => ({ body: {} }));
  const res = await handle(new Request('http://bff.test/products', { method: 'POST', body: '{}' }));
  assert.equal(res.status, 405);
});
