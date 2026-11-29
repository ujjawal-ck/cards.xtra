/**
 * catalog — the one place screens get brands and products from.
 *
 * Today the source is the small hand-checked sample in data/catalog. When the
 * protein, fitness, store and product feeds arrive, register them with
 * `setCatalogSource(...)` (once, at startup or after a fetch) and every screen
 * updates, with no screen change: brands and products can grow or shrink, and
 * nothing here assumes a count, a brand or a category.
 *
 * Rates are NOT part of the catalogue: they always come live from the store
 * payloads (lib/rateScope, query/useFitnessStores).
 */
import { useEffect, useState } from 'react';
import { BRANDS as SAMPLE_BRANDS } from '../data/catalog/brands';
import { PRODUCTS as SAMPLE_PRODUCTS } from '../data/catalog/products';
import type { Brand, Product } from '../data/catalog/types';

export type { Brand, Product } from '../data/catalog/types';

export interface CatalogSource {
  /** Where this data came from, for logs and the footer ("Sample", "Product API"). */
  id: string;
  brands: Brand[];
  products: Product[];
}

export interface Catalog extends CatalogSource {
  brandById: Map<string, Brand>;
  productById: Map<string, Product>;
}

function build(src: CatalogSource): Catalog {
  return {
    ...src,
    brandById: new Map(src.brands.map((b) => [b.id, b])),
    productById: new Map(src.products.map((p) => [p.id, p])),
  };
}

let current: Catalog = build({ id: 'sample', brands: SAMPLE_BRANDS, products: SAMPLE_PRODUCTS });
const listeners = new Set<() => void>();

/** Replace the catalogue (a feed finished loading, a shelf was added...). */
export function setCatalogSource(src: CatalogSource): void {
  current = build(src);
  listeners.forEach((l) => l());
}

export function getCatalog(): Catalog {
  return current;
}

/** The current catalogue; re-renders when the source changes. */
export function useCatalog(): Catalog {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return current;
}
