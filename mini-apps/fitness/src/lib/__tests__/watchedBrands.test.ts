jest.mock('expo-secure-store', () => {
  const mockMem: Record<string, string> = {};
  return {
    getItemAsync: async (k: string) => mockMem[k] ?? null,
    setItemAsync: async (k: string, v: string) => {
      mockMem[k] = v;
    },
    deleteItemAsync: async (k: string) => {
      delete mockMem[k];
    },
  };
});

import { rateChange, watchBrand, unwatchBrand, markSeen, loadWatchedBrands, refillDaysLeft } from '../watchedBrands';

test('a rate change is claimed only when both rates are known', () => {
  expect(rateChange(5, 7)).toEqual({ kind: 'up', from: 5, to: 7 });
  expect(rateChange(7, 4.5)).toEqual({ kind: 'down', from: 7, to: 4.5 });
  expect(rateChange(7, 7)).toEqual({ kind: 'same' });
  expect(rateChange(null, 7)).toEqual({ kind: 'new' });
  expect(rateChange(7, null)).toEqual({ kind: 'unknown' });
});

test('watching a brand remembers the rate seen, and opening it resets the baseline', async () => {
  expect(await watchBrand('muscleblaze', 5, 'muscleblaze-coupon-codes-perks')).toBe(true);
  expect(await watchBrand('muscleblaze', 9, 'x')).toBe(true); // already watched: unchanged
  let list = await loadWatchedBrands();
  expect(list.map((b) => [b.brandId, b.seenRate])).toEqual([['muscleblaze', 5]]);
  await markSeen('muscleblaze', 7, 'muscleblaze-coupon-codes-perks');
  list = await loadWatchedBrands();
  expect(list[0].seenRate).toBe(7);
  await unwatchBrand('muscleblaze');
  expect((await loadWatchedBrands()).length).toBe(0);
});

test('the list is capped at 8 brands', async () => {
  for (let i = 0; i < 8; i++) await watchBrand(`b${i}`, 1, null);
  expect(await watchBrand('one-too-many', 1, null)).toBe(false);
});

test('the refill date is the user’s own cycle, never a guess', () => {
  const NOW = Date.parse('2026-11-30T00:00:00Z');
  const day = 86400000;
  expect(refillDaysLeft({}, NOW)).toBeNull();
  expect(refillDaysLeft({ refillWeeks: 6 }, NOW)).toBeNull(); // no last-bought date yet
  expect(refillDaysLeft({ refillWeeks: 4, lastBoughtAt: NOW - 20 * day }, NOW)).toBe(8);
  expect(refillDaysLeft({ refillWeeks: 4, lastBoughtAt: NOW - 30 * day }, NOW)).toBe(-2);
});
