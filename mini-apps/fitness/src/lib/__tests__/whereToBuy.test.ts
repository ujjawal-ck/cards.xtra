import { stores } from './storeFixtures';
import { FITNESS_STORES, storeEntry } from '../../data/fitnessStores';
import { BRANDS } from '../../data/catalog/brands';
import { PRODUCTS } from '../../data/catalog/products';
import { buildSellerRows, rateShares } from '../whereToBuy';
import { searchCatalog } from '../catalogSearch';

const on = BRANDS.find((b) => b.id === 'optimum-nutrition')!;

test('every seller appears, sorted by supplement rate; Flipkart at 1.5% on Food & Nutrition', () => {
  const rows = buildSellerRows(on, stores, null);
  expect(rows.map((r) => r.slug).sort()).toEqual([...on.soldAt].sort());
  // A store whose only row names another brand ("Bioabsorb Brand Products",
  // "Hyuga Brand Products") gives no rate for ON, decided from the row's own words.
  expect(rows.map((r) => r.rate)).toEqual([2, 1.5, null, null]);
  expect(rows.slice(2).every((r) => r.status === 'rate-unknown')).toBe(true);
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

test('a store row for another brand shows the API’s words and no rate', () => {
  const nb = buildSellerRows(on, stores, 2000).find((r) => r.slug === 'nutrabay-coupon-codes-perks')!;
  expect(nb).toMatchObject({ status: 'rate-unknown', estimate: null, offerLine: 'Cashback on Nutrabay' });
  expect(nb.note).toBe('The listed rate is for Bioabsorb Brand Products');
});

test('a general row ("all orders") applies to any brand, and its own conditions show', () => {
  const hk = buildSellerRows(on, stores, null).find((r) => r.slug === 'healthkart-perks')!;
  expect(hk).toMatchObject({ status: 'cashback', rate: 2 });
  const fuel = BRANDS.find((b) => b.id === 'fuel-one')!;
  const row = buildSellerRows(fuel, stores, null).find((r) => r.slug === 'fuel-one-coupons-perks')!;
  expect(row).toMatchObject({ status: 'cashback', rate: 2.5, note: 'New users only' });
});

test('a seller the API does not return is "no cashback", listed last', () => {
  const rows = buildSellerRows({ ...on, soldAt: [...on.soldAt, 'amazon'] }, stores, null);
  expect(rows.find((r) => r.slug === 'amazon')).toMatchObject({ status: 'no-cashback', name: 'Amazon' });
  expect(rows[rows.length - 1].slug).toBe('amazon'); // no-cashback sorts last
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
  expect(shares.has('nutrabay-coupon-codes-perks')).toBe(false); // row is for another brand
  expect(shares.has('hyugalife-coupons-perks')).toBe(false); // row is for another brand
});
