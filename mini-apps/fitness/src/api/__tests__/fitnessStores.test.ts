import category from '../__fixtures__/prod.fitness_category.json';
import flipkart from '../__fixtures__/prod.store_flipkart.json';
import amazon from '../__fixtures__/prod.store_amazon.json';
import {
  mapFitnessCategory,
  mapFitnessStorePage,
  mapFitnessStore,
  sortByRate,
  sortBySupplementRate,
} from '../fitnessStoresMapper';
import { FITNESS_STORES, storeEntry } from '../../data/fitnessStores';

const categoryEntries = FITNESS_STORES.filter((s) => s.source === 'health-beauty');
const categoryStores = mapFitnessCategory(category, categoryEntries);

describe('fitness stores from production rows (27 Nov 2026)', () => {
  const stores = mapFitnessCategory(category, categoryEntries);

  it('finds every listed category store the API returns', () => {
    expect(stores.map((s) => s.slug)).toEqual(categoryEntries.map((e) => e.slug));
  });

  it('uses our display names, not the API "… Perks" names', () => {
    const mb = categoryStores.find((s) => s.slug === 'muscleblaze-coupon-codes-perks')!;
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

  it('estimates Flipkart from its Food & Nutrition rate, not the 3% headline (P0-02)', () => {
    const fk = mapFitnessStorePage(flipkart, storeEntry('flipkart')!)!;
    expect(fk.rateText).toBe('3%');
    expect(fk.supplementRate).toBe(1.5);
    expect(fk.supplementRateText).toBe('1.5%');
    expect(fk.supplementRateCategory).toBe('Food & Nutrition');
  });

  it('gives a tiered store with no row covering supplements no supplement rate', () => {
    // Same page, but every row's wording now names something else.
    const noNutrition = JSON.parse(JSON.stringify(flipkart).replace(/Food & Nutrition/g, 'Fashion'));
    const fk = mapFitnessStorePage(noNutrition, storeEntry('flipkart')!)!;
    expect(fk.supplementRate).toBeNull();
    expect(fk.supplementRateText).toBe('');
  });

  it('keeps every rate row with its own wording', () => {
    const fk = mapFitnessStorePage(flipkart, storeEntry('flipkart')!)!;
    expect(fk.rateRows.length).toBeGreaterThan(1);
    expect(fk.rateRows.every((r) => r.details.length > 0)).toBe(true);
  });

  it('uses the headline rate for a single-rate store, and ranks unknown rates last', () => {
    const mb = categoryStores.find((s) => s.slug === 'muscleblaze-coupon-codes-perks')!;
    expect(mb.supplementRate).toBe(mb.rate);
    const noNutrition = JSON.parse(JSON.stringify(flipkart).replace(/Food & Nutrition/g, 'Fashion'));
    const fk = mapFitnessStorePage(noNutrition, storeEntry('flipkart')!)!;
    const sorted = sortBySupplementRate([fk, ...categoryStores]);
    expect(sorted[sorted.length - 1].slug).toBe('flipkart');
    for (let i = 1; i < sorted.length - 1; i++) {
      expect(sorted[i - 1].supplementRate!).toBeGreaterThanOrEqual(sorted[i].supplementRate!);
    }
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
