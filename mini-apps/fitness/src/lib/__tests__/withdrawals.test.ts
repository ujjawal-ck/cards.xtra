const mockMem = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockMem.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockMem.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockMem.delete(k)),
}));

import { saveCheckingWithdrawal, loadCheckingWithdrawal, clearCheckingWithdrawal } from '../withdrawalRecords';
import { formatDate, relativeDay } from '../formatDate';
import { amountBucket } from '../amountBucket';

test('an unconfirmed withdrawal is kept as "Checking", then reads as not sent after 24 h', async () => {
  await saveCheckingWithdrawal({ amount: 542.4, method: 'UPI', destination: 'name@upi' }, 0);
  expect((await loadCheckingWithdrawal(60_000))?.expired).toBe(false);
  expect((await loadCheckingWithdrawal(25 * 60 * 60_000))?.expired).toBe(true);
  expect((await loadCheckingWithdrawal(0))?.record.amount).toBe(542.4);
  await clearCheckingWithdrawal();
  expect(await loadCheckingWithdrawal(0)).toBeNull();
});

test('one date format: "27 Nov 2026"', () => {
  expect(formatDate(new Date(2026, 10, 27))).toBe('27 Nov 2026');
  expect(formatDate('not a date')).toBe('');
  const now = new Date(2026, 10, 27, 12, 0).getTime();
  expect(relativeDay(new Date(2026, 10, 27, 10, 12).getTime(), now, '10:12 am')).toBe('Today, 10:12 am');
  expect(relativeDay(new Date(2026, 10, 26, 9, 0).getTime(), now)).toBe('Yesterday');
  expect(relativeDay(new Date(2026, 10, 24, 9, 0).getTime(), now)).toBe('24 Nov 2026');
});

test('analytics get an amount bucket, never the exact rupees', () => {
  expect([0, 99.6, 250, 999, 1240.6].map(amountBucket)).toEqual(['0', '1-249', '250-999', '250-999', '1000+']);
});
