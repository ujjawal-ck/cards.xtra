/**
 * Products: a read-only, allowlisted front for the internal Product Data API
 * (automation team). The app never sees the upstream address or key.
 *
 *   GET /products/shelves                         shelves = scrape search terms that hold products
 *   GET /products?shelf=&q=&brand=&partner=&...   a page of products (trimmed)
 *   GET /products/{partner}/{id}                  one product, with images, specs and offers
 *   GET /products/{partner}/{id}/history          price over time (one point per scrape)
 *
 * Shelves are DATA, not code: whatever search terms the scraper has run appear
 * automatically, filtered by the optional PRODUCT_SHELF_TERMS allow-list
 * (comma-separated). New shelves, brands and products need no app release.
 *
 * Rules: key only in the X-API-Key header (never ?key=, which lands in logs);
 * no Authorization or cookies are forwarded; unknown query parameters are
 * rejected; responses are public and CDN-cacheable.
 */

export const PRODUCT_PARAMS = new Set([
  'shelf', 'q', 'brand', 'partner', 'min_price', 'max_price', 'min_rating', 'in_stock', 'sort', 'page', 'limit',
]);
const SORTS = new Set(['price', '-price', '-discount_percent', '-rating', '-rating_count']);
const MAX_LIMIT = 50;
const UPSTREAM_TIMEOUT_MS = 8000;
const LIST_FIELDS = [
  'partner', 'product_id', 'name', 'brand', 'price', 'mrp', 'discount_percent', 'in_stock', 'seller', 'rating',
  'rating_count', 'review_count', 'net_quantity', 'category_path', 'source_url', 'scraped_at', 'search_query',
].join(',');

const CACHE = {
  list: 'public, s-maxage=900, stale-while-revalidate=3600',
  detail: 'public, s-maxage=1800, stale-while-revalidate=7200',
  history: 'public, s-maxage=21600, stale-while-revalidate=86400',
  shelves: 'public, s-maxage=3600, stale-while-revalidate=86400',
};

function json(status, body, cache = 'no-store') {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': cache, 'x-contract': 'products-v1' },
  });
}
const err = (status, code, detail) =>
  json(status, { errors: [{ status: String(status), code, title: detail, detail }] });

const num = (v) =>
  v === null || v === undefined || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null;
const slug = (s) => /^[a-z0-9][a-z0-9 .&'-]{0,40}$/i.test(String(s));
const pid = (s) => /^[A-Za-z0-9_-]{2,40}$/.test(String(s));
const TEXT = /^[\p{L}\p{N} .&'-]{1,60}$/u;

/** "50 g" / "1 kg" / "2.27 kg" -> grams, else null (pieces and ml are not grams). */
export function gramsOf(netQuantity) {
  const m = String(netQuantity ?? '')
    .trim()
    .toLowerCase()
    .match(/^([\d.,]+)\s*(kg|g|gm|gms|grams?|lb|lbs)\b/);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ''));
  if (!Number.isFinite(n) || n <= 0) return null;
  const unit = m[2];
  const g = unit === 'kg' ? n * 1000 : unit.startsWith('lb') ? n * 453.592 : n;
  return Math.round(g);
}

export function shapeRow(r) {
  const price = num(r.price);
  const grams = gramsOf(r.net_quantity);
  const partner = String(r.partner ?? '').toLowerCase();
  return {
    id: `${partner}:${r.product_id}`,
    partner,
    productId: String(r.product_id),
    name: r.name ?? '',
    brand: r.brand ?? '',
    price,
    mrp: num(r.mrp),
    discountPercent: num(r.discount_percent),
    inStock: r.in_stock === 1 || r.in_stock === true,
    seller: r.seller ?? null,
    rating: num(r.rating),
    ratingCount: num(r.rating_count),
    netQuantity: { raw: r.net_quantity ?? null, grams },
    pricePer100g: price !== null && grams ? Math.round((price / grams) * 100 * 100) / 100 : null,
    categoryPath: String(r.category_path ?? '')
      .split('>')
      .map((s) => s.trim())
      .filter(Boolean),
    sourceUrl: typeof r.source_url === 'string' && /^https?:\/\//.test(r.source_url) ? r.source_url : null,
    scrapedAt: r.scraped_at ?? null,
  };
}

export function shapeDetail(item) {
  const rec = item?.record ?? {};
  const images = (rec.media?.images ?? [])
    .filter((u) => typeof u === 'string' && u.startsWith('https://'))
    .slice(0, 6);
  const offers = (rec.offers ?? []).slice(0, 6).map((o) => ({
    type: o.type ?? null,
    text: o.text ?? null,
    code: o.code ?? null,
    discountAmount: num(o.discount_amount),
    discountPercent: num(o.discount_percent),
    validTill: o.valid_till ?? null,
  }));
  const specs = {};
  for (const [group, rows] of Object.entries(rec.specs ?? {})) {
    if (rows && typeof rows === 'object') {
      specs[group] = Object.fromEntries(
        Object.entries(rows)
          .slice(0, 20)
          .map(([k, v]) => [k, String(v)]),
      );
    }
  }
  return {
    ...shapeRow(item),
    images,
    offers,
    specs,
    ingredients: item.ingredients ?? null,
    keyActives: Array.isArray(item.key_actives) ? item.key_actives.slice(0, 10) : [],
    claims: Array.isArray(item.claims) ? item.claims.slice(0, 10) : [],
  };
}

/** Which shelves exist: scrape search terms with products, minus anything not allow-listed. */
export function shelvesFromStats(stats, allow) {
  const rows = stats?.clean?.by_query ?? stats?.raw?.by_query ?? [];
  const allowSet = allow ? new Set(allow.map((s) => s.trim().toLowerCase()).filter(Boolean)) : null;
  return rows
    .filter((r) => r.search_query && Number(r.products) > 0)
    .filter((r) => !allowSet || allowSet.has(String(r.search_query).toLowerCase()))
    .map((r) => ({
      id: String(r.search_query).toLowerCase(),
      label: String(r.search_query),
      products: Number(r.products),
    }))
    .sort((a, b) => b.products - a.products);
}

export function createProducts({ config, fetchImpl = fetch }) {
  const base = (config.productBaseUrl || '').replace(/\/+$/, '');

  async function upstreamJson(path, params) {
    const url = new URL(base + path);
    for (const [k, v] of Object.entries(params ?? {})) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
    const res = await fetchImpl(url.toString(), {
      method: 'GET',
      headers: { 'x-api-key': config.productApiKey, accept: 'application/json' },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (res.status === 404) return { notFound: true };
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    return { body: await res.json() };
  }

  return async function handle(method, path, searchParams) {
    if (method !== 'GET') return err(405, 'METHOD_NOT_ALLOWED', 'Read only.');
    if (!base || !config.productApiKey) {
      return err(503, 'NOT_CONFIGURED', 'Products are not configured on the server.');
    }
    const parts = path.replace(/^\/products\/?/, '').split('/').filter(Boolean);

    try {
      if (parts[0] === 'shelves' && parts.length === 1) {
        const { body } = await upstreamJson('/stats');
        const allow = config.productShelfTerms ? config.productShelfTerms.split(',') : null;
        return json(200, { data: shelvesFromStats(body, allow), meta: { asOf: new Date().toISOString() } }, CACHE.shelves);
      }

      if (parts.length === 2 || (parts.length === 3 && parts[2] === 'history')) {
        const [partner, id] = parts;
        if (!slug(partner) || !pid(id)) return err(400, 'BAD_REQUEST', 'Invalid product id.');
        if (parts.length === 3) {
          const { body, notFound } = await upstreamJson(
            `/raw/${encodeURIComponent(partner)}/${encodeURIComponent(id)}`,
            { fields: 'scraped_at,price,mrp,in_stock', latest: '0' },
          );
          if (notFound) return err(404, 'NOT_FOUND', 'No such product.');
          const points = (body.items ?? [])
            .map((r) => ({ at: r.scraped_at, price: num(r.price), mrp: num(r.mrp), inStock: r.in_stock === 1 }))
            .filter((p) => p.price !== null)
            .reverse();
          return json(200, { data: points, meta: { asOf: new Date().toISOString() } }, CACHE.history);
        }
        const { body, notFound } = await upstreamJson(
          `/clean/${encodeURIComponent(partner)}/${encodeURIComponent(id)}`,
        );
        const item = body?.items?.[0];
        if (notFound || !item) return err(404, 'NOT_FOUND', 'No such product.');
        return json(200, { data: shapeDetail(item), meta: { asOf: new Date().toISOString() } }, CACHE.detail);
      }

      if (parts.length === 0) {
        for (const k of searchParams.keys()) {
          if (!PRODUCT_PARAMS.has(k)) return err(400, 'BAD_REQUEST', `Unknown parameter: ${k}`);
        }
        const p = Object.fromEntries(searchParams.entries());
        if (p.partner && !slug(p.partner)) return err(400, 'BAD_REQUEST', 'Invalid partner.');
        if (p.sort && !SORTS.has(p.sort)) return err(400, 'BAD_REQUEST', 'Invalid sort.');
        if (p.q && !TEXT.test(p.q)) return err(400, 'BAD_REQUEST', 'Invalid search.');
        if (p.brand && !TEXT.test(p.brand)) return err(400, 'BAD_REQUEST', 'Invalid brand.');
        if (p.shelf && !TEXT.test(p.shelf)) return err(400, 'BAD_REQUEST', 'Invalid shelf.');
        for (const k of ['min_price', 'max_price', 'min_rating', 'page', 'limit']) {
          if (p[k] !== undefined && num(p[k]) === null) return err(400, 'BAD_REQUEST', `Invalid ${k}.`);
        }
        const limit = Math.min(MAX_LIMIT, Math.max(1, Math.trunc(num(p.limit) ?? 20)));
        const page = Math.max(1, Math.trunc(num(p.page) ?? 1));
        const { body } = await upstreamJson('/clean', {
          query: p.shelf,
          q: p.q,
          brand: p.brand,
          partner: p.partner,
          min_price: p.min_price,
          max_price: p.max_price,
          min_rating: p.min_rating,
          in_stock: p.in_stock === '1' ? '1' : undefined,
          sort: p.sort,
          page,
          limit,
          fields: LIST_FIELDS,
        });
        const data = (body.items ?? []).map(shapeRow);
        const total = num(body.total) ?? data.length;
        return json(
          200,
          { data, meta: { page, limit, total, hasMore: page * limit < total, asOf: new Date().toISOString() } },
          CACHE.list,
        );
      }
      return err(404, 'NOT_FOUND', 'Not found.');
    } catch {
      // Never echo upstream details.
      return err(502, 'UPSTREAM_ERROR', 'Products are unavailable. Please try again.');
    }
  };
}
