import category from '../../api/__fixtures__/prod.fitness_category.json';
import flipkart from '../../api/__fixtures__/prod.store_flipkart.json';
import { mapFitnessCategory, mapFitnessStorePage } from '../../api/fitnessStoresMapper';
import { FITNESS_STORES, storeEntry } from '../../data/fitnessStores';
import { BRANDS } from '../../data/catalog/brands';
import { PRODUCTS } from '../../data/catalog/products';
import { topRateForBrand, upToCashbackText, productFacts, packLabel, servingsPerPack, sharedRate, sharedRateLine } from '../catalogRates';
import { clockTime } from '../clockTime';

const stores = [
  ...mapFitnessCategory(category, FITNESS_STORES.filter((s) => s.source === 'health-beauty')),
  mapFitnessStorePage(flipkart, storeEntry('flipkart')!)!,
];
const brand = (id: string) => BRANDS.find((b) => b.id === id)!;

test('a product shows the best supplement rate among its brand’s stores', () => {
  // Optimum Nutrition: HealthKart 2%, Flipkart 1.5% on Food & Nutrition. Nutrabay (own brands
  // only) and Hyugalife (0% on ON) never count, whatever their 9% headline says.
  const r = topRateForBrand(brand('optimum-nutrition'), stores)!;
  expect(r.value).toBe(2);
  expect(r.storeSlug).toBe('healthkart-perks');
  expect(upToCashbackText(r)).toBe('Up to 2% cashback');
  // MuscleBlaze sells on its own site at 7%.
  expect(topRateForBrand(brand('muscleblaze'), stores)!.value).toBe(7);
});

test('Flipkart counts at its Food & Nutrition rate, never the 3% headline', () => {
  const onlyFlipkart = { ...brand('optimum-nutrition'), soldAt: ['flipkart'] };
  expect(topRateForBrand(onlyFlipkart, stores)!.value).toBe(1.5);
});

test('no live rates → no cashback line', () => {
  expect(topRateForBrand(brand('optimum-nutrition'), undefined)).toBeNull();
  expect(topRateForBrand(brand('optimum-nutrition'), [])).toBeNull();
});

test('card facts come from the label: protein per scoop and whole servings', () => {
  const on = PRODUCTS.find((p) => p.id === 'on-gold-standard-100-whey')!;
  expect(packLabel(on.packGrams)).toBe('2.27 kg');
  expect(servingsPerPack(on)).toBe(74);
  expect(productFacts(on)).toBe('24 g protein · 74 servings');
});

test('last-updated time reads like "10:42 am"', () => {
  expect(clockTime(new Date(2026, 10, 27, 10, 42).getTime())).toBe('10:42 am');
  expect(clockTime(new Date(2026, 10, 27, 0, 5).getTime())).toBe('12:05 am');
  expect(clockTime(new Date(2026, 10, 27, 13, 0).getTime())).toBe('1:00 pm');
});

test('a rate every card shares is shown once, with the store', () => {
  const a = { value: 9, unit: 'percent' as const, storeSlug: 'flipkart' };
  expect(sharedRate([a, { ...a }, { ...a }])).toEqual(a);
  expect(sharedRate([a, { ...a, value: 7 }])).toBeNull();
  expect(sharedRate([a, { ...a, storeSlug: 'healthkart' }])).toBeNull();
  expect(sharedRate([a, null])).toBeNull();
  expect(sharedRate([a])).toBeNull();
  expect(sharedRateLine(a, [{ slug: 'flipkart', name: 'Flipkart' } as any])).toBe('Up to 9% cashback on each at Flipkart');
  expect(sharedRateLine(a, undefined)).toBe('Up to 9% cashback on each');
});
