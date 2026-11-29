import { getCatalog, setCatalogSource } from '..';

test('screens can be fed a different catalogue without code changes', () => {
  const sample = getCatalog();
  expect(sample.id).toBe('sample');
  expect(sample.brandById.get(sample.brands[0].id)).toBe(sample.brands[0]);

  setCatalogSource({ id: 'feed', brands: [], products: [] });
  expect(getCatalog().id).toBe('feed');
  expect(getCatalog().products).toEqual([]); // brands and products can shrink to none

  setCatalogSource({ id: sample.id, brands: sample.brands, products: sample.products });
  expect(getCatalog().products.length).toBe(sample.products.length);
});
