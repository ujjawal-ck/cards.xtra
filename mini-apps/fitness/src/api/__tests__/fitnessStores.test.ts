import category from '../__fixtures__/prod.fitness_category.json';
import flipkart from '../__fixtures__/prod.store_flipkart.json';
import amazon from '../__fixtures__/prod.store_amazon.json';
import {
  mapFitnessCategory,
  mapFitnessStorePage,
  mapFitnessStore,
  sortByRate,
} from '../fitnessStoresMapper';
import { FITNESS_STORES, storeEntry } from '../../data/fitnessStores';

const categoryEntries = FITNESS_STORES.filter((s) => s.source === 'health-beauty');

describe('fitness stores from production rows (27 Nov 2026)', () => {
  const stores = mapFitnessCategory(category, categoryEntries);

  it('finds every listed category store the API returns', () => {
    expect(stores.map((s) => s.slug)).toEqual(categoryEntries.map((e) => e.slug));
  });

  it('uses our display names, not the API "… Perks" names', () => {
    const mb = stores.find((s) => s.slug === 'muscleblaze-coupon-codes-perks')!;
    expect(mb.name).toBe('MuscleBlaze');
    expect(mb.rateText).toBe('7%');
    expect(mb.previousRateText).toBe('3%');
  });

  it('formats decimal rates without trailing zeros', () => {
    const mt = stores.find((s) => s.slug === 'muscletech-coupon-perks')!;
    expect(mt.rateText).toBe('4.5%');
  });

  it('ignores stores that are not in our fitness list', () => {
    expect(stores.find((s) => s.slug === 'bella-vita-coupons-perks')).toBeUndefined();
  });

  it('sorts highest percentage first', () => {
    const sorted = sortByRate(stores);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i - 1].rate).toBeGreaterThanOrEqual(sorted[i].rate);
    }
  });
});

describe('store pages', () => {
  it('marks a marketplace with category rates as "up to"', () => {
    const fk = mapFitnessStorePage(flipkart, storeEntry('flipkart')!);
    expect(fk).not.toBeNull();
    expect(fk!.name).toBe('Flipkart');
    expect(fk!.upTo).toBe(true);
  });

  it('hides a store that pays 0% today', () => {
    expect(mapFitnessStorePage(amazon, storeEntry('amazon')!)).toBeNull();
  });

  it('never shows a store with a missing or negative rate', () => {
    const entry = storeEntry('healthkart-perks')!;
    expect(mapFitnessStore({ cashback: { amount: '-1', payment_type: 'percent' } }, entry)).toBeNull();
    expect(mapFitnessStore({}, entry)).toBeNull();
  });
});
