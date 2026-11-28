/**
 * fitnessStores.ts — which CashKaro stores this app shows, and how they are
 * grouped.
 *
 * This list only says WHICH stores count as fitness stores. Everything a user
 * sees about a store (rate, logo, terms, tracking link) comes live from the
 * CashKaro API. A store the API doesn't return, or returns at 0%, is hidden.
 *
 * Slugs are CashKaro offer `unique_identifier`s on the mini-app API
 * (checked against production on 27 Nov 2026).
 */

export type StoreKind = 'supplements' | 'wellness' | 'marketplace';

export interface FitnessStoreEntry {
  slug: string;
  kind: StoreKind;
  /** Display name. The API's names carry internal suffixes ("… Perks"). */
  name: string;
  /** Where the API lists the store: a category slug, or its own store page. */
  source: 'health-beauty' | 'store-page';
  /** Sells many brands, so its headline rate may not apply to every brand. */
  multiBrand: boolean;
  /**
   * For a store with category-wise rates: matches the `details` of the rate
   * row that covers protein and supplements (Flipkart: "Food & Nutrition",
   * 1.5% on 27 Nov 2026, where the 3% headline is Kids' Footwear). Without a
   * match, a tiered store gets no rupee estimate (PM review P0-02).
   */
  fitnessRateMatch?: RegExp;
  /**
   * The store pays cashback only on these catalogue brands (brand ids);
   * every other brand earns 0 % there, whatever the headline says. Read from
   * the store's CashKaro page (`brandRuleSource`, checked `brandRuleCheckedOn`).
   * Because the headline mixes brand rates, even these brands get no rupee
   * estimate: the row says "see rates" instead.
   */
  paysOnlyOnBrands?: string[];
  /**
   * The store's headline rate is for its own brands only (Hyugalife: "9% on
   * Hyuga brand products"). Other brands earn a different rate that the API
   * does not return, so we show no rate for them, only "cashback applies".
   */
  headlineOwnBrandsOnly?: boolean;
  /** Brands the store pays 0 % on (Hyugalife: Optimum Nutrition, BSN, Isopure). */
  zeroOnBrands?: string[];
  brandRuleSource?: string;
  brandRuleCheckedOn?: string;
}

/** API category that holds most fitness stores on the mini-app API. */
export const FITNESS_CATEGORY = 'health-beauty';

export const FITNESS_STORES: FitnessStoreEntry[] = [
  { slug: 'muscleblaze-coupon-codes-perks', kind: 'supplements', name: 'MuscleBlaze', source: 'health-beauty', multiBrand: false },
  {
    slug: 'nutrabay-coupon-codes-perks',
    kind: 'supplements',
    name: 'Nutrabay',
    source: 'health-beauty',
    multiBrand: true,
    // "9% Bioabsorb Brand Products / 6% All Nutrabay Brand Products / 0% other
    // Brand Products": an Optimum Nutrition tub bought there earns nothing.
    paysOnlyOnBrands: ['nutrabay', 'bioabsorb'],
    brandRuleSource: 'https://cashkaro.com/stores/nutrabay-coupon-codes',
    brandRuleCheckedOn: '2026-11-29',
  },
  {
    slug: 'hyugalife-coupons-perks',
    kind: 'supplements',
    name: 'Hyugalife',
    source: 'health-beauty',
    multiBrand: true,
    // Store page, checked 29 Nov 2026: "9% on Hyuga brand products, 7% on other
    // brands (excluding Optimum Nutrition, BSN and Isopure), 0% on those three".
    headlineOwnBrandsOnly: true,
    zeroOnBrands: ['optimum-nutrition', 'isopure'],
    brandRuleSource: 'https://cashkaro.com/stores/hyugalife-coupons',
    brandRuleCheckedOn: '2026-11-29',
  },
  { slug: 'healthkart-perks', kind: 'supplements', name: 'HealthKart', source: 'health-beauty', multiBrand: true },
  { slug: 'muscletech-coupon-perks', kind: 'supplements', name: 'MuscleTech', source: 'health-beauty', multiBrand: false },
  { slug: 'fuel-one-coupons-perks', kind: 'supplements', name: 'Fuel One', source: 'health-beauty', multiBrand: false },
  { slug: 'hk-vitals-coupons-perks', kind: 'wellness', name: 'HK Vitals', source: 'health-beauty', multiBrand: false },
  { slug: 'truebasics-coupons-perks', kind: 'wellness', name: 'TrueBasics', source: 'health-beauty', multiBrand: false },
  { slug: 'nutriburst-india-coupons-perks', kind: 'wellness', name: 'Nutriburst', source: 'health-beauty', multiBrand: false },
  { slug: 'flipkart', kind: 'marketplace', name: 'Flipkart', source: 'store-page', multiBrand: true, fitnessRateMatch: /food\s*&\s*nutrition/i },
  { slug: 'amazon', kind: 'marketplace', name: 'Amazon', source: 'store-page', multiBrand: true },
];

export const STORE_KIND_LABEL: Record<StoreKind, string> = {
  supplements: 'Protein & supplements',
  wellness: 'Vitamins & wellness',
  marketplace: 'Marketplaces',
};

export const STORE_KINDS: StoreKind[] = ['supplements', 'wellness', 'marketplace'];

export function storeEntry(slug: string): FitnessStoreEntry | undefined {
  return FITNESS_STORES.find((s) => s.slug === slug);
}

/**
 * Internal suffixes CashKaro puts in store names ("MuscleBlaze Perks",
 * "Flipkart CB  Live Paytm"). Users must never see them (PM review P0-03).
 */
const INTERNAL_NAME_PARTS = /\b(?:perks|cb|live\s+paytm)\b/gi;

/**
 * The name a user sees for a store: our curated name when we list the store,
 * otherwise the API name with the internal suffixes removed.
 */
export function storeDisplayName(slug: string | null | undefined, apiName: string | null | undefined): string {
  const entry = slug ? storeEntry(slug) : undefined;
  if (entry) return entry.name;
  const cleaned = String(apiName ?? '')
    .replace(INTERNAL_NAME_PARTS, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned;
}
