import { stores } from './storeFixtures';
import { productCashback, priceAfterCashback, storeForPartner } from '../productCashback';

const flipkartWhey = { partner: 'flipkart', brand: 'Acme', categoryPath: ['Health', 'Food & Nutrition', 'Protein'], price: 2000 };

test('the store is the CashKaro store whose name matches the product partner', () => {
  expect(storeForPartner('Flipkart', stores)?.slug).toBe('flipkart');
  expect(storeForPartner('flipkart', stores)?.slug).toBe('flipkart');
  expect(storeForPartner('Nykaa', stores)).toBeUndefined();
});

test('a category row that names the product category gives the rate and a rounded-down estimate', () => {
  const c = productCashback(flipkartWhey, stores);
  expect(c).toMatchObject({ status: 'cashback', rate: 1.5, unit: 'percent', rateText: '1.5%', estimate: 30 });
  expect(priceAfterCashback(2000, c)).toBe(1970);
});

test('a product in a category no row covers gets no rate, not a guess', () => {
  const c = productCashback({ ...flipkartWhey, categoryPath: ['Gardening', 'Seeds'], brand: 'Zed' }, stores);
  expect(c.status).toBe('rate-unknown');
});

test('a retailer CashKaro does not pay on says no cashback', () => {
  expect(productCashback({ ...flipkartWhey, partner: 'nykaa' }, stores)).toEqual({ status: 'no-cashback' });
});

test('an own-brand row covers only that brand', () => {
  const other = productCashback({ partner: 'Hyugalife', brand: 'Optimum Nutrition', categoryPath: [], price: 5000 }, stores);
  expect(other.status).toBe('rate-unknown');
  const own = productCashback({ partner: 'Hyugalife', brand: 'Hyuga', categoryPath: [], price: 5000 }, stores);
  expect(own).toMatchObject({ status: 'cashback', rate: 9, estimate: 450 });
});

test('no price means no estimate and no after-cashback price', () => {
  const c = productCashback({ ...flipkartWhey, price: null }, stores);
  expect(c).toMatchObject({ status: 'cashback', estimate: null });
  expect(priceAfterCashback(null, c)).toBeNull();
});
