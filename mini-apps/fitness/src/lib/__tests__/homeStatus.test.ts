import { homeStatus } from '../homeStatus';
import type { OrderListRow } from '../../api/ordersMapper';

const NOW = Date.parse('2026-11-29T12:00:00Z');
const order = (status: string, merchantName = 'Flipkart'): OrderListRow => ({ id: `${status}-${merchantName}`, status, merchantName, amount: '₹96' } as unknown as OrderListRow);
const visit = (name: string, hoursAgo: number) => ({ slug: `${name.toLowerCase()}-slug`, name, at: NOW - hoursAgo * 3600000 }) as any;
const base = { orders: [], confirmed: null, minimum: 250, visits: [], now: NOW };

test('a delayed order outranks everything', () => {
  const s = homeStatus({ ...base, orders: [order('pending'), order('delayed', 'Myntra')], confirmed: 300 });
  expect(s).toMatchObject({ kind: 'delayed', action: 'orders' });
  expect(s!.title).toContain('Myntra');
});

test('confirmed money at or above the minimum says withdraw; below it shows the exact remainder', () => {
  expect(homeStatus({ ...base, confirmed: 250 })).toMatchObject({ kind: 'withdraw', title: '₹250 is ready to withdraw' });
  const near = homeStatus({ ...base, confirmed: 187.5 });
  expect(near).toMatchObject({ kind: 'near', title: '₹62.50 more to withdraw' });
});

test('pending orders are "tracked", never earned', () => {
  const s = homeStatus({ ...base, orders: [order('pending'), order('pending', 'Nutrabay')] });
  expect(s).toMatchObject({ kind: 'tracked', title: '2 orders are tracked' });
});

test('a recent store visit with no order from that store is "watching"; an old or matched one is not', () => {
  expect(homeStatus({ ...base, visits: [visit('Myntra', 5)] })).toMatchObject({ kind: 'waiting', storeSlug: 'myntra-slug' });
  expect(homeStatus({ ...base, visits: [visit('Myntra', 5 * 24)] })).toBeNull();
  expect(homeStatus({ ...base, visits: [visit('Myntra', 5)], orders: [order('paid', 'Myntra')] })).toBeNull();
});

test('nothing to say means no card', () => {
  expect(homeStatus(base)).toBeNull();
  expect(homeStatus({ ...base, confirmed: 0 })).toBeNull();
});
