import { coverageOf, bestCoveringRow, rateCondition } from '../rateScope';

const SUPPLEMENT = ['food & nutrition', 'nutrition', 'supplements', 'protein'];

test('rows that say "all orders" apply to any product', () => {
  expect(coverageOf('Cashback on all Orders', ['Optimum Nutrition'])).toBe('all');
  expect(coverageOf('Cashback on all orders', [])).toBe('all');
});

test('a row for one brand applies only to that brand', () => {
  expect(coverageOf('Cashback on Hyuga Brand Products', ['Optimum Nutrition', ...SUPPLEMENT])).toBe('no');
  expect(coverageOf('Cashback on Bioabsorb Brand Products', ['Optimum Nutrition'])).toBe('no');
  expect(coverageOf('Cashback for New Users of Fuel One', ['Fuel One'])).toBe('match');
});

test('a category row applies when the product names that category', () => {
  const row = 'Cashback on Books & General Merchandise (Beauty, Sports, Food & Nutrition)';
  expect(coverageOf(row, SUPPLEMENT)).toBe('match');
  expect(coverageOf('Cashback on Fashion & Lifestyle', SUPPLEMENT)).toBe('no');
});

test('no wording means unknown, never a guess', () => {
  expect(coverageOf('', SUPPLEMENT)).toBe('unknown');
  expect(coverageOf(undefined, SUPPLEMENT)).toBe('unknown');
});

test('the best covering row wins; rows that do not apply are ignored', () => {
  const rows = [
    { amount: 9, unit: 'percent' as const, details: 'Cashback on Hyuga Brand Products' },
    { amount: 2.4, unit: 'percent' as const, details: 'Cashback on Fashion & Lifestyle' },
    { amount: 1.5, unit: 'percent' as const, details: 'Cashback on Books (Food & Nutrition)' },
  ];
  expect(bestCoveringRow(rows, SUPPLEMENT)!.row.amount).toBe(1.5);
  expect(bestCoveringRow(rows.slice(0, 2), SUPPLEMENT)).toBeNull();
});

test('conditions come from the row wording', () => {
  expect(rateCondition('Cashback for New Users of Fuel One')).toBe('New users only');
  expect(rateCondition('Cashback on all orders')).toBe('');
});
