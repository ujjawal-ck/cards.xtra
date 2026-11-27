/** P1-03: a timeline tile appears only when the API sent its value. */
import flipkart from '../__fixtures__/prod.store_flipkart.json';
import { mapOfferStore } from '../offersMapper';

const withAttrs = (extra: Record<string, unknown>) => {
  const body = JSON.parse(JSON.stringify(flipkart));
  Object.assign(body.data.attributes, extra);
  return body;
};

test('no timeline fields → no tiles (never "—" or a guessed "No")', () => {
  expect(mapOfferStore(flipkart)?.timelineTiles).toEqual([]);
});

test('tiles follow the fields that exist', () => {
  const s = mapOfferStore(withAttrs({ tracking_speed: '72 Hours', expected_confirmation_days: 60 }))!;
  expect(s.timelineTiles.map((t) => [t.kind, t.label, t.metric, t.unit])).toEqual([
    ['track', 'Pending within', '72', 'hours'],
    ['confirm', 'Cashback confirms in', '60', 'days'],
  ]);
  const withApp = mapOfferStore(withAttrs({ app_tracking_enabled_android: false }))!;
  expect(withApp.timelineTiles).toEqual([
    expect.objectContaining({ kind: 'appOrders', label: 'Cashback on Flipkart app orders?', metric: 'No' }),
  ]);
});

test('a store with category rates reads "Up to"', () => {
  expect(mapOfferStore(flipkart)?.cashbackPrefix).toBe('Up to');
});
