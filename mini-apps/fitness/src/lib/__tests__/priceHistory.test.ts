import { priceStats } from '../priceHistory';

const NOW = Date.parse('2026-11-29T00:00:00Z');
const day = (n: number) => new Date(NOW - n * 86400000).toISOString();
const pt = (n: number, price: number) => ({ at: day(n), price, mrp: null, inStock: true });

test('"lowest in 30 days" needs 5+ readings over 14+ days and today at the low', () => {
  const ok = [pt(20, 300), pt(15, 280), pt(10, 260), pt(5, 270), pt(0, 255)];
  expect(priceStats(ok, NOW)).toMatchObject({ readings: 5, spanDays: 20, low: 255, isLowest30: true, enoughToDraw: true });
  const notLow = [pt(20, 200), pt(15, 280), pt(10, 260), pt(5, 270), pt(0, 255)];
  expect(priceStats(notLow, NOW).isLowest30).toBe(false);
});

test('too little history says nothing', () => {
  expect(priceStats([pt(0, 100)], NOW)).toMatchObject({ isLowest30: false, enoughToDraw: false });
  const shortSpan = [pt(5, 300), pt(4, 290), pt(3, 280), pt(2, 270), pt(0, 250)];
  expect(priceStats(shortSpan, NOW).isLowest30).toBe(false);
  expect(priceStats([], NOW).readings).toBe(0);
});

test('readings older than 30 days are ignored; scrape timestamps without a T parse as UTC', () => {
  const old = [{ at: '2026-09-01 10:00:00', price: 10, mrp: null, inStock: true }, pt(0, 99)];
  expect(priceStats(old, NOW).readings).toBe(1);
});
