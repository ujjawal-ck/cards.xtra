import category from '../../api/__fixtures__/prod.fitness_category.json';
import flipkart from '../../api/__fixtures__/prod.store_flipkart.json';
import { mapFitnessCategory, mapFitnessStorePage } from '../../api/fitnessStoresMapper';
import { FITNESS_STORES, storeEntry } from '../../data/fitnessStores';
import { BRANDS } from '../../data/catalog/brands';
import { PRODUCTS } from '../../data/catalog/products';
import { buildSellerRows } from '../whereToBuy';
import { searchCatalog } from '../catalogSearch';

const stores = [
  ...mapFitnessCategory(category, FITNESS_STORES.filter((s) => s.source === 'health-beauty')),
  mapFitnessStorePage(flipkart, storeEntry('flipkart')!)!,
];
const on = BRANDS.find((b) => b.id === 'optimum-nutrition')!;

test('every seller appears, sorted by supplement rate; Flipkart at 1.5% on Food & Nutrition', () => {
  const rows = buildSellerRows(on, stores, null);
  expect(rows.map((r) => r.slug).sort()).toEqual([...on.soldAt].sort());
  expect(rows.map((r) => r.rate)).toEqual([9, 9, 2, 1.5]);
  const fk = rows.find((r) => r.slug === 'flipkart')!;
  expect(fk.rateLabel).toBe('1.5% on Food & Nutrition');
  expect(fk.note).toBe('Flipkart’s rate for supplements');
  expect(rows.every((r) => r.estimate === null)).toBe(true); // no typed price → no ₹ figure
});

test('estimates appear only with a typed price, rounded down to the rupee', () => {
  const rows = buildSellerRows(on, stores, 6999);
  expect(rows[0].estimate).toBe(629); // 9% of ₹6,999 = ₹629.91
  expect(rows.find((r) => r.slug === 'flipkart')!.estimate).toBe(104); // 1.5% = ₹104.985
});

test('a seller the API does not return is "no cashback", listed last', () => {
  const rows = buildSellerRows({ ...on, soldAt: [...on.soldAt, 'amazon'] }, stores, null);
  expect(rows[rows.length - 1]).toMatchObject({ slug: 'amazon', status: 'no-cashback', name: 'Amazon' });
});

test('search finds products by brand + type words, then brands and stores', () => {
  const r = searchCatalog('muscleblaze creatine', PRODUCTS, BRANDS, FITNESS_STORES);
  expect(r.products.map((p) => p.id)).toEqual(['muscleblaze-micronised-creatine-monohydrate']);
  const b = searchCatalog('nutrabay', PRODUCTS, BRANDS, FITNESS_STORES);
  expect(b.brands.map((x) => x.id)).toEqual(['nutrabay']);
  expect(b.stores.map((x) => x.slug)).toEqual(['nutrabay-coupon-codes-perks']);
  expect(searchCatalog('   ', PRODUCTS, BRANDS, FITNESS_STORES).products).toEqual([]);
});
