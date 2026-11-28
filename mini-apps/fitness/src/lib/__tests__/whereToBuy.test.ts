import category from '../../api/__fixtures__/prod.fitness_category.json';
import flipkart from '../../api/__fixtures__/prod.store_flipkart.json';
import { mapFitnessCategory, mapFitnessStorePage } from '../../api/fitnessStoresMapper';
import { FITNESS_STORES, storeEntry } from '../../data/fitnessStores';
import { BRANDS } from '../../data/catalog/brands';
import { PRODUCTS } from '../../data/catalog/products';
import { buildSellerRows, rateShares } from '../whereToBuy';
import { searchCatalog } from '../catalogSearch';

const stores = [
  ...mapFitnessCategory(category, FITNESS_STORES.filter((s) => s.source === 'health-beauty')),
  mapFitnessStorePage(flipkart, storeEntry('flipkart')!)!,
];
const on = BRANDS.find((b) => b.id === 'optimum-nutrition')!;

test('every seller appears, sorted by supplement rate; Flipkart at 1.5% on Food & Nutrition', () => {
  const rows = buildSellerRows(on, stores, null);
  expect(rows.map((r) => r.slug).sort()).toEqual([...on.soldAt].sort());
  // Nutrabay sells ON but pays 0 % on other brands: it is never a cashback seller for ON.
  // Hyugalife pays 0% on Optimum Nutrition too, so only HealthKart (2%) and Flipkart (1.5%) count.
  expect(rows.map((r) => r.rate)).toEqual([2, 1.5, null, null]);
  expect(rows[rows.length - 1]).toMatchObject({
    slug: 'nutrabay-coupon-codes-perks',
    status: 'no-cashback',
    note: 'Nutrabay pays cashback only on its own brands',
  });
  const fk = rows.find((r) => r.slug === 'flipkart')!;
  expect(fk.rateLabel).toBe('1.5% on Food & Nutrition');
  expect(fk.note).toBe('Flipkart’s rate for supplements');
  expect(rows.every((r) => r.estimate === null)).toBe(true); // no typed price → no ₹ figure
});

test('estimates appear only with a typed price, rounded down to the rupee', () => {
  const rows = buildSellerRows(on, stores, 6999);
  expect(rows[0].estimate).toBe(139); // HealthKart 2% of ₹6,999 = ₹139.98
  expect(rows.find((r) => r.slug === 'flipkart')!.estimate).toBe(104); // 1.5% = ₹104.985
});

test('Nutrabay brand at Nutrabay: cashback store, but no single rate or ₹ figure', () => {
  const nb = BRANDS.find((b) => b.id === 'nutrabay')!;
  const row = buildSellerRows(nb, stores, 2000).find((r) => r.slug === 'nutrabay-coupon-codes-perks')!;
  expect(row).toMatchObject({ status: 'rate-unknown', estimate: null });
});

test('Hyugalife: 0% on ON and Isopure, own-brand headline only for others', () => {
  const hy = 'hyugalife-coupons-perks';
  const onRow = buildSellerRows(on, stores, 5000).find((r) => r.slug === hy)!;
  expect(onRow).toMatchObject({ status: 'no-cashback', note: 'Hyugalife pays 0% cashback on Optimum Nutrition' });
  const mt = BRANDS.find((b) => b.id === 'avvatar')!;
  const other = buildSellerRows(mt, stores, 5000).find((r) => r.slug === hy)!;
  expect(other).toMatchObject({ status: 'rate-unknown', estimate: null, offerLine: 'Cashback on Hyugalife' });
});

test('a seller the API does not return is "no cashback", listed last', () => {
  const rows = buildSellerRows({ ...on, soldAt: [...on.soldAt, 'amazon'] }, stores, null);
  expect(rows.find((r) => r.slug === 'amazon')).toMatchObject({ status: 'no-cashback', name: 'Amazon' });
  expect(rows.slice(-2).every((r) => r.status === 'no-cashback')).toBe(true);
});

test('search finds products by brand + type words, then brands and stores', () => {
  const r = searchCatalog('muscleblaze creatine', PRODUCTS, BRANDS, FITNESS_STORES);
  expect(r.products.map((p) => p.id)).toEqual(['muscleblaze-micronised-creatine-monohydrate']);
  const b = searchCatalog('nutrabay', PRODUCTS, BRANDS, FITNESS_STORES);
  expect(b.brands.map((x) => x.id)).toEqual(['nutrabay']);
  expect(b.stores.map((x) => x.slug)).toEqual(['nutrabay-coupon-codes-perks']);
  expect(searchCatalog('   ', PRODUCTS, BRANDS, FITNESS_STORES).products).toEqual([]);
});

test('rate bars share one scale: best is full, half the rate is half a bar, others get none', () => {
  const mb = BRANDS.find((b) => b.id === 'muscleblaze')!;
  const shares = rateShares(buildSellerRows(mb, stores, null));
  expect(shares.get('muscleblaze-coupon-codes-perks')).toBe(1);
  expect(shares.get('healthkart-perks')).toBeCloseTo(2 / 7);
  expect(shares.has('nutrabay-coupon-codes-perks')).toBe(false); // 0% brand
  expect(shares.has('hyugalife-coupons-perks')).toBe(false); // rate varies
});
