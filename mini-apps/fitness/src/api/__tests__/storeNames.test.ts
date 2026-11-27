/**
 * Users never see CashKaro's internal store-name suffixes (PM review P0-03):
 * "MuscleBlaze Perks", "Flipkart CB  Live Paytm".
 */
import category from '../__fixtures__/prod.fitness_category.json';
import flipkart from '../__fixtures__/prod.store_flipkart.json';
import amazon from '../__fixtures__/prod.store_amazon.json';
import { mapCategoryOffers, mapOfferStore } from '../offersMapper';
import { storeDisplayName } from '../../data/fitnessStores';

const INTERNAL = /\b(perks|cb|paytm)\b/i;

test('every store name from the production category has no internal suffix', () => {
  const rows = mapCategoryOffers(category);
  expect(rows.length).toBeGreaterThan(30);
  for (const r of rows) {
    expect(r.name).not.toMatch(INTERNAL);
    expect(r.name.trim()).toBe(r.name);
    expect(r.name.length).toBeGreaterThan(0);
  }
});

test('store pages use the curated name', () => {
  expect(mapOfferStore(flipkart)?.name).toBe('Flipkart');
  expect(mapOfferStore(amazon)?.name).toBe('Amazon');
  const mb = mapCategoryOffers(category).find((r) => r.slug === 'muscleblaze-coupon-codes-perks');
  expect(mb?.name).toBe('MuscleBlaze');
});

test('an unlisted store falls back to the API name without the suffixes', () => {
  expect(storeDisplayName('some-new-store', 'Foxtale Perks')).toBe('Foxtale');
  expect(storeDisplayName(undefined, 'Myntra CB  Live Paytm')).toBe('Myntra');
  expect(storeDisplayName('x', 'Cbazaar')).toBe('Cbazaar');
});
