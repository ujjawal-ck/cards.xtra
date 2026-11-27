import {
  priceBreakdown,
  activePercent,
  cashbackEstimate,
  formatPerGram,
  parseRupees,
} from '../pricePerGram';

const whey = { packGrams: 2000, servingGrams: 33, activePerServingGrams: 25 };

describe('priceBreakdown', () => {
  it('computes rupees per gram of protein from label facts and typed price', () => {
    const r = priceBreakdown(4200, whey)!;
    expect(r.servings).toBeCloseTo(60.606, 2);
    expect(r.activeGrams).toBeCloseTo(1515.15, 1);
    expect(r.perGram).toBeCloseTo(2.772, 3);
    expect(r.perServing).toBeCloseTo(69.3, 1);
  });

  it('returns null for missing or nonsense inputs', () => {
    expect(priceBreakdown(0, whey)).toBeNull();
    expect(priceBreakdown(NaN, whey)).toBeNull();
    expect(priceBreakdown(999, { ...whey, servingGrams: 0 })).toBeNull();
    expect(priceBreakdown(999, { ...whey, activePerServingGrams: 40 })).toBeNull();
  });
});

describe('activePercent', () => {
  it('is protein per scoop as a whole percent', () => {
    expect(activePercent(whey)).toBe(76);
  });
});

describe('cashbackEstimate', () => {
  it('rounds down to whole paise so we never overstate cashback', () => {
    expect(cashbackEstimate(4200, 7)).toBe(294);
    expect(cashbackEstimate(1249, 4.5)).toBe(56.2);
    expect(cashbackEstimate(999.99, 9)).toBe(89.99);
  });
  it('is null without a price or rate', () => {
    expect(cashbackEstimate(0, 7)).toBeNull();
    expect(cashbackEstimate(1000, 0)).toBeNull();
  });
});

describe('formatting and parsing', () => {
  it('formats per-gram with two decimals', () => {
    expect(formatPerGram(2.7721)).toBe('₹2.77');
  });
  it('parses typed rupee amounts', () => {
    expect(parseRupees('1,249')).toBe(1249);
    expect(parseRupees('₹ 2399.50')).toBe(2399.5);
    expect(Number.isNaN(parseRupees('12a'))).toBe(true);
    expect(Number.isNaN(parseRupees('1.234'))).toBe(true);
  });
});
