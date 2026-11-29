import { priceAge } from '../priceAge';

const NOW = Date.parse('2026-11-29T12:00:00Z');

test('a recent price says how many hours old it is', () => {
  expect(priceAge('2026-11-29 09:00:00', NOW)).toEqual({ label: 'Price checked 3 h ago', stale: false });
  expect(priceAge('2026-11-28 09:00:00', NOW)).toEqual({ label: 'Price checked yesterday', stale: false });
});

test('a price older than 72 hours shows its date and is stale', () => {
  expect(priceAge('2026-11-20 15:04:20', NOW)).toEqual({ label: 'Price from 20 Nov', stale: true });
});

test('no timestamp says nothing', () => {
  expect(priceAge(null, NOW)).toEqual({ label: '', stale: false });
  expect(priceAge('garbage', NOW)).toEqual({ label: '', stale: false });
});
