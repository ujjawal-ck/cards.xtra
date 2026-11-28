/**
 * catalogRates.ts — live cashback for catalogue products, and the label facts
 * cards show. Pure functions, unit-tested.
 *
 * A product's cashback is the best SUPPLEMENT rate (P0-02) among the stores
 * that sell its brand and pay today. Unknown rates (a tiered store with no
 * matching row) don't count. No store with a known rate → null, and the card
 * shows no cashback line.
 */
import type { FitnessStore } from '../api/fitnessStoresMapper';
import type { Brand, Product } from '../data/catalog/types';
import { storeEntry } from '../data/fitnessStores';

export interface TopRate {
  value: number;
  unit: 'percent' | 'flat';
  /** The store paying it. */
  storeSlug: string;
}

export function topRateForBrand(brand: Brand | undefined, stores: FitnessStore[] | undefined): TopRate | null {
  if (!brand || !stores) return null;
  let best: TopRate | null = null;
  for (const s of stores) {
    if (!brand.soldAt.includes(s.slug) || s.supplementRate === null) continue;
    // A store whose rate depends on the brand gives no single figure to show.
    const entry = storeEntry(s.slug);
    if (entry?.paysOnlyOnBrands || entry?.headlineOwnBrandsOnly || entry?.zeroOnBrands?.includes(brand.id)) continue;
    // Percent beats flat (they can't be compared without a price).
    const candidate: TopRate = { value: s.supplementRate, unit: s.supplementRateUnit, storeSlug: s.slug };
    if (
      !best ||
      (candidate.unit === 'percent' && best.unit === 'flat') ||
      (candidate.unit === best.unit && candidate.value > best.value)
    ) {
      best = candidate;
    }
  }
  return best;
}

function pretty(n: number): string {
  return String(parseFloat(n.toFixed(2)));
}

/** "9%" / "₹50". */
export function rateText(rate: TopRate): string {
  return rate.unit === 'flat' ? `₹${pretty(rate.value)}` : `${pretty(rate.value)}%`;
}

/**
 * The one rate every product in a list shares (same value, unit and store),
 * or null when they differ or any is unknown. A list where every card says
 * "Up to 9%" tells the user nothing: show the shared rate once, in the
 * section header, and let the cards talk about the product.
 */
export function sharedRate(rates: (TopRate | null)[]): TopRate | null {
  if (rates.length < 2) return null;
  const [first] = rates;
  if (!first) return null;
  for (const r of rates) {
    if (!r || r.value !== first.value || r.unit !== first.unit || r.storeSlug !== first.storeSlug) return null;
  }
  return first;
}

/** "Up to 9% cashback on each at Flipkart" for a section header. */
export function sharedRateLine(rate: TopRate, stores: FitnessStore[] | undefined): string {
  const store = stores?.find((s) => s.slug === rate.storeSlug)?.name;
  return `Up to ${rateText(rate)} cashback on each${store ? ` at ${store}` : ''}`;
}

/** "Up to 9% cashback" — one format everywhere (spec §2.5, P1-12). */
export function upToCashbackText(rate: TopRate): string {
  return `Up to ${rateText(rate)} cashback`;
}

/** "2.27 kg" / "250 g". */
export function packLabel(grams: number): string {
  return grams >= 1000 ? `${parseFloat((grams / 1000).toFixed(2))} kg` : `${grams} g`;
}

/** Whole servings in the pack, rounded down. */
export function servingsPerPack(product: Product): number {
  return Math.floor(product.packGrams / product.servingGrams);
}

/** "24 g protein · 74 servings" / "3 g creatine · 83 servings". */
export function productFacts(product: Product): string {
  const unit = product.type === 'creatine' ? 'creatine' : 'protein';
  return `${pretty(product.activePerServingGrams)} g ${unit} · ${servingsPerPack(product)} servings`;
}

/** Card tag from the product's tags (first match wins). */
export function productTag(product: Product): string | null {
  if (product.type === 'isolate') return 'Isolate';
  if (product.tags.includes('veg')) return 'Veg';
  if (product.tags.includes('lactose_free')) return 'Lactose-free';
  if (product.tags.includes('budget')) return 'Budget';
  if (product.tags.includes('premium')) return 'Premium';
  return null;
}
