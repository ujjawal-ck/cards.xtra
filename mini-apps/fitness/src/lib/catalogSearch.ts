/**
 * catalogSearch.ts — local search over the catalogue (there is no search
 * API): products first, then brands, then stores. Matches every word of the
 * query, case-insensitive, against name, brand and type words.
 */
import type { Brand, Product, ProductType } from '../data/catalog/types';

const TYPE_WORDS: Record<ProductType, string> = {
  whey: 'whey protein',
  isolate: 'whey isolate protein',
  plant: 'plant protein vegan',
  creatine: 'creatine monohydrate',
};

export interface StoreRef {
  slug: string;
  name: string;
}

export interface SearchResults {
  products: Product[];
  brands: Brand[];
  stores: StoreRef[];
}

function words(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

function matches(haystack: string, q: string[]): boolean {
  const h = haystack.toLowerCase();
  return q.every((w) => h.includes(w));
}

export function searchCatalog(
  query: string,
  products: Product[],
  brands: Brand[],
  stores: StoreRef[],
): SearchResults {
  const q = words(query);
  if (q.length === 0) return { products: [], brands: [], stores: [] };
  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  return {
    products: products.filter((p) =>
      matches(`${brandName.get(p.brandId) ?? ''} ${p.name} ${TYPE_WORDS[p.type]}`, q),
    ),
    brands: brands.filter((b) => matches(b.name, q)),
    stores: stores.filter((s) => matches(s.name, q)),
  };
}

/** Fixed "Try searching" suggestions with live counts from the catalogue (C4). */
export const SEARCH_SUGGESTIONS = ['whey protein', 'whey isolate', 'plant protein', 'creatine monohydrate'];
