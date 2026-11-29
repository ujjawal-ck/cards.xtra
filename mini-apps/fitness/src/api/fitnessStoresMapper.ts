/**
 * fitnessStoresMapper.ts — turn CashKaro offer rows into the fitness store
 * list the Home and Brand screens show.
 *
 * Pure functions (no network) so they are unit-tested against recorded
 * production rows.
 */
import { publicAssetUrl, type OfferCashback } from './offersMapper';
import type { FitnessStoreEntry, StoreKind } from '../data/fitnessStores';
import { SUPPLEMENT_TERMS } from '../data/shelfTerms';
import { bestCoveringRow, type RateRowLike } from '../lib/rateScope';

/** One rate row from the store's payload, in the API's own words. */
export interface FitnessRateRow extends RateRowLike {}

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
   * Every rate row the payload gave (headline first), each with the text that
   * says what it covers. Whether a row applies to a product is decided from
   * that text (lib/rateScope), never from a store or brand name in the app.
   */
  rateRows: FitnessRateRow[];
  /**
   * The rate that applies to protein and supplements, used for every rupee
   * estimate and for "where to buy" ranking (PM review P0-02). For a store
   * with one rate it is the headline rate. For a store with several rows it
   * is the best row whose own wording covers supplements (lib/rateScope), or
   * null when none does: then the app shows no rupee figure ("Rate varies by
   * product"). Which row applies to a given BRAND is decided per brand in
   * lib/whereToBuy and lib/catalogRates, from the same wording.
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

const CATEGORY_WORDS = /food\s*&\s*nutrition|sports\s+nutrition|health\s*&\s*wellness|supplements?|nutrition|protein/i;

/** The category named in a rate row's details ("Cashback on Food & Nutrition"). */
function rateCategory(details: string | undefined): string {
  const m = String(details ?? '').match(CATEGORY_WORDS);
  return m ? m[0] : '';
}

function toRow(r: OfferCashback | undefined): FitnessRateRow | null {
  const amount = Number(r?.amount);
  if (!r || !isFinite(amount) || amount <= 0) return null;
  return { amount, unit: r.payment_type === 'flat' ? 'flat' : 'percent', details: String(r.details ?? '').trim() };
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

  const rateRows = [cb, ...secondaryRates].map(toRow).filter((r): r is FitnessRateRow => r !== null);
  const anyWording = rateRows.some((r) => r.details);

  // The rate that applies to supplements in general: the best row whose own
  // wording covers them ("all orders", or a category row naming nutrition).
  // A row for one brand ("Hyuga Brand Products") does not. A list row with no
  // wording at all and no extra rates is a single-rate store: its headline.
  let supplementRate: number | null = null;
  let supplementRateUnit: 'percent' | 'flat' = rateUnit;
  let supplementRateCategory = '';
  if (!anyWording && !tiered) {
    supplementRate = rate;
  } else {
    const hit = bestCoveringRow(rateRows, SUPPLEMENT_TERMS);
    if (hit) {
      supplementRate = hit.row.amount;
      supplementRateUnit = hit.row.unit;
      supplementRateCategory = hit.coverage === 'match' ? rateCategory(hit.row.details) : '';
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
    rateRows,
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
