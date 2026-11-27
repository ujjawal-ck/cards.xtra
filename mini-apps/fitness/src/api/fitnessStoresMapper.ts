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
  /**
   * The rate that applies to protein and supplements, used for every rupee
   * estimate and for "where to buy" ranking (PM review P0-02). For a store
   * with one rate it is the headline rate. For a store with category-wise
   * rates it is the row matched by `fitnessRateMatch`, or null when no row
   * matches: then the app shows no rupee figure ("Rate varies by product").
   */
  supplementRate: number | null;
  supplementRateUnit: 'percent' | 'flat';
  /** "1.5%" / "₹50", or '' when `supplementRate` is null. */
  supplementRateText: string;
  /** The category the rate is for ("Food & Nutrition"), or '' for a store-wide rate. */
  supplementRateCategory: string;
  /** The store's tracked click-out link (cashback_url), for Shop & Earn
   *  from a product's "Where to buy" row. Undefined when the API has none. */
  cashbackUrl?: string;
}

function pretty(n: number): string {
  return String(parseFloat(n.toFixed(2)));
}

function formatRate(n: number, unit: 'percent' | 'flat'): string {
  return unit === 'flat' ? `₹${pretty(n)}` : `${pretty(n)}%`;
}

/** The category named in a rate row's details ("Cashback on Food & Nutrition"). */
function rateCategory(details: string | undefined, match: RegExp): string {
  const m = String(details ?? '').match(match);
  return m ? m[0] : '';
}

/**
 * Map one offer's `attributes` (from a category list row or a store page)
 * plus our catalogue entry. Returns null when the store pays nothing today,
 * so a 0% store is never shown as a cashback store.
 *
 * `secondaryRates` are the store page's category-wise rate rows. A category
 * list row doesn't carry them, only `secondary_cashback_count`.
 */
export function mapFitnessStore(
  attributes: any,
  entry: FitnessStoreEntry,
  secondaryRates: OfferCashback[] = [],
): FitnessStore | null {
  const cb: OfferCashback | undefined = attributes?.cashback;
  const rate = Number(cb?.amount ?? 0);
  if (!isFinite(rate) || rate <= 0) return null;
  const rateUnit = cb?.payment_type === 'flat' ? 'flat' : 'percent';
  const prev = Number(cb?.strike_out_value ?? 0);
  const tiered = secondaryRates.length > 0 || Number(attributes?.secondary_cashback_count ?? 0) > 0;

  let supplementRate: number | null = null;
  let supplementRateUnit: 'percent' | 'flat' = rateUnit;
  let supplementRateCategory = '';
  if (!tiered) {
    supplementRate = rate;
  } else if (entry.fitnessRateMatch) {
    const match = entry.fitnessRateMatch;
    const row = [cb, ...secondaryRates].find((r) => r && match.test(String(r.details ?? '')));
    const amount = Number(row?.amount);
    if (row && isFinite(amount) && amount > 0) {
      supplementRate = amount;
      supplementRateUnit = row.payment_type === 'flat' ? 'flat' : 'percent';
      supplementRateCategory = rateCategory(row.details, match);
    }
  }

  return {
    slug: entry.slug,
    name: entry.name,
    kind: entry.kind,
    logo: publicAssetUrl(attributes?.image_url),
    rate,
    rateUnit,
    rateText: formatRate(rate, rateUnit),
    previousRateText: isFinite(prev) && prev > 0 && prev < rate ? formatRate(prev, rateUnit) : '',
    upTo: tiered,
    supplementRate,
    supplementRateUnit,
    supplementRateText: supplementRate === null ? '' : formatRate(supplementRate, supplementRateUnit),
    supplementRateCategory,
    cashbackUrl: typeof attributes?.cashback_url === 'string' && attributes.cashback_url.trim()
      ? attributes.cashback_url.trim()
      : undefined,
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
  const secondary: OfferCashback[] = included
    .flatMap((i) => (Array.isArray(i?.secondary_cashback) ? i.secondary_cashback : []))
    .map((s: any) => s?.attributes)
    .filter((a: any): a is OfferCashback => !!a && a.amount != null);
  return mapFitnessStore(attributes, entry, secondary);
}

/**
 * Highest supplement rate first (the rate that applies to protein, not the
 * headline); rupee-flat rates after percentages; stores with no known
 * supplement rate last. For "where to buy" and the calculator.
 */
export function sortBySupplementRate(stores: FitnessStore[]): FitnessStore[] {
  return [...stores].sort((a, b) => {
    if ((a.supplementRate === null) !== (b.supplementRate === null)) return a.supplementRate === null ? 1 : -1;
    if (a.supplementRateUnit !== b.supplementRateUnit) return a.supplementRateUnit === 'percent' ? -1 : 1;
    return (b.supplementRate ?? 0) - (a.supplementRate ?? 0);
  });
}

/** Highest headline rate first; rupee-flat rates after percentages. */
export function sortByRate(stores: FitnessStore[]): FitnessStore[] {
  return [...stores].sort((a, b) => {
    if (a.rateUnit !== b.rateUnit) return a.rateUnit === 'percent' ? -1 : 1;
    return b.rate - a.rate;
  });
}
