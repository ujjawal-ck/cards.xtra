/**
 * fitnessStoresMapper.ts — turn CashKaro offer rows into the fitness store
 * list the Home and Brand screens show.
 *
 * Pure functions (no network) so they are unit-tested against recorded
 * production rows.
 */
import { publicAssetUrl, type OfferCashback } from './offersMapper';
import type { FitnessStoreEntry, StoreKind } from '../data/fitnessStores';

export interface FitnessStore {
  slug: string;
  name: string;
  kind: StoreKind;
  logo?: string;
  /** Headline cashback amount as a number (percent or rupees). */
  rate: number;
  rateUnit: 'percent' | 'flat';
  /** "9%" / "₹50". */
  rateText: string;
  /** Previous rate when the store's rate was boosted ("7%"), else ''. */
  previousRateText: string;
  /** True when the store has category-wise rates, so the headline is "up to". */
  upTo: boolean;
}

function pretty(n: number): string {
  return String(parseFloat(n.toFixed(2)));
}

function formatRate(n: number, unit: 'percent' | 'flat'): string {
  return unit === 'flat' ? `₹${pretty(n)}` : `${pretty(n)}%`;
}

/**
 * Map one offer's `attributes` (from a category list row or a store page)
 * plus our catalogue entry. Returns null when the store pays nothing today,
 * so a 0% store is never shown as a cashback store.
 */
export function mapFitnessStore(
  attributes: any,
  entry: FitnessStoreEntry,
  hasSecondaryRates = false,
): FitnessStore | null {
  const cb: OfferCashback | undefined = attributes?.cashback;
  const rate = Number(cb?.amount ?? 0);
  if (!isFinite(rate) || rate <= 0) return null;
  const rateUnit = cb?.payment_type === 'flat' ? 'flat' : 'percent';
  const prev = Number(cb?.strike_out_value ?? 0);
  return {
    slug: entry.slug,
    name: entry.name,
    kind: entry.kind,
    logo: publicAssetUrl(attributes?.image_url),
    rate,
    rateUnit,
    rateText: formatRate(rate, rateUnit),
    previousRateText: isFinite(prev) && prev > 0 && prev < rate ? formatRate(prev, rateUnit) : '',
    upTo: hasSecondaryRates || Number(attributes?.secondary_cashback_count ?? 0) > 0,
  };
}

/** Rows of `GET /offers/category/<slug>` → stores in our list, in list order. */
export function mapFitnessCategory(res: any, entries: FitnessStoreEntry[]): FitnessStore[] {
  const rows: any[] = Array.isArray(res?.data) ? res.data : [];
  const bySlug = new Map<string, any>();
  for (const row of rows) {
    const slug = row?.attributes?.unique_identifier;
    if (slug) bySlug.set(String(slug), row.attributes);
  }
  return entries
    .map((e) => (bySlug.has(e.slug) ? mapFitnessStore(bySlug.get(e.slug), e) : null))
    .filter((s): s is FitnessStore => s !== null);
}

/** `GET /offers/<slug>` (a single store page) → one store, or null. */
export function mapFitnessStorePage(res: any, entry: FitnessStoreEntry): FitnessStore | null {
  const attributes = res?.data?.attributes;
  if (!attributes) return null;
  const included: any[] = Array.isArray(res?.included) ? res.included : [];
  const hasSecondary = included.some(
    (i) => Array.isArray(i?.secondary_cashback) && i.secondary_cashback.length > 0,
  );
  return mapFitnessStore(attributes, entry, hasSecondary);
}

/** Highest rate first; rupee-flat rates after percentages. */
export function sortByRate(stores: FitnessStore[]): FitnessStore[] {
  return [...stores].sort((a, b) => {
    if (a.rateUnit !== b.rateUnit) return a.rateUnit === 'percent' ? -1 : 1;
    return b.rate - a.rate;
  });
}
