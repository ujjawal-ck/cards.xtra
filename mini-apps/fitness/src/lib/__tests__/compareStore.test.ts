import { addToCompare, removeFromCompare, clearCompare, compareIds, COMPARE_MAX } from '../compareStore';
import { setTypedPrice, getTypedPrice } from '../typedPrices';

beforeEach(() => clearCompare());

test('compare holds up to 3 products, no duplicates', () => {
  expect(addToCompare('a')).toBe(true);
  expect(addToCompare('a')).toBe(true);
  expect(addToCompare('b')).toBe(true);
  expect(addToCompare('c')).toBe(true);
  expect(addToCompare('d')).toBe(false);
  expect(compareIds()).toEqual(['a', 'b', 'c']);
  expect(COMPARE_MAX).toBe(3);
  removeFromCompare('b');
  expect(compareIds()).toEqual(['a', 'c']);
});

test('each product keeps its own typed price; clearing a price removes it', () => {
  setTypedPrice('x', 6999);
  setTypedPrice('y', 2499.5);
  expect(getTypedPrice('x')).toBe(6999);
  setTypedPrice('x', null);
  expect(getTypedPrice('x')).toBeNull();
  expect(getTypedPrice('y')).toBe(2499.5);
});
