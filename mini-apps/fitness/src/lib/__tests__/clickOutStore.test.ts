/**
 * The click-out loop's memory (P0-06 resume, P1-05 welcome back, P1-04 tips).
 */
const mockMem = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockMem.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockMem.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockMem.delete(k)),
}));

const load = () => {
  let m: typeof import('../clickOutStore');
  jest.isolateModules(() => {
    m = require('../clickOutStore');
  });
  return m!;
};

beforeEach(() => mockMem.clear());

test('a guest’s pending store survives login for 30 minutes, then expires', async () => {
  const s = load();
  await s.saveResumeTarget({ slug: 'muscleblaze-coupon-codes-perks', name: 'MuscleBlaze' }, 1_000);
  // A fresh module (app restarted) still finds it in storage.
  const s2 = load();
  expect((await s2.loadResumeTarget(1_000 + 29 * 60_000))?.name).toBe('MuscleBlaze');
  expect(await s2.loadResumeTarget(1_000 + 31 * 60_000)).toBeNull();
  expect(await s2.loadResumeTarget(1_000)).toBeNull(); // cleared after expiry
});

test('welcome back fires once, only within 30 minutes of the latest visit', async () => {
  const s = load();
  await s.recordClickOut('nutrabay-coupon-codes-perks', 'Nutrabay', 0);
  expect(await s.takeWelcomeBack(31 * 60_000)).toBeNull();
  await s.recordClickOut('muscleblaze-coupon-codes-perks', 'MuscleBlaze', 100 * 60_000);
  expect((await s.takeWelcomeBack(110 * 60_000))?.name).toBe('MuscleBlaze');
  expect(await s.takeWelcomeBack(111 * 60_000)).toBeNull();
  const log = await s.loadClickOutLog();
  expect(log.map((v) => v.slug)).toEqual(['muscleblaze-coupon-codes-perks', 'nutrabay-coupon-codes-perks']);
});

test('tips show for the first 3 taps, then once a month per store', async () => {
  const s = load();
  const day = 24 * 60 * 60_000;
  expect(await s.shouldShowPreClick('a', 0)).toBe(true);
  expect(await s.shouldShowPreClick('a', 1)).toBe(true);
  expect(await s.shouldShowPreClick('a', 2)).toBe(true);
  expect(await s.shouldShowPreClick('a', 3)).toBe(false);
  expect(await s.shouldShowPreClick('b', 4)).toBe(true); // b never shown
  expect(await s.shouldShowPreClick('b', 5)).toBe(false);
  expect(await s.shouldShowPreClick('a', 31 * day)).toBe(true);
});
