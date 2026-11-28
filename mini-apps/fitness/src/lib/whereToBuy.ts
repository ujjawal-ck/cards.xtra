/**
 * whereToBuy.ts — the sellers of a brand, for a product page (spec §2.7,
 * P0-02, P1-01). Pure; unit-tested.
 *
 * Every store in the brand's `soldAt` appears:
 *   - cashback:     the API returns it with a known supplement rate;
 *   - rate-unknown: it pays, but category rates don't say which covers
 *                   supplements (no rupee figure);
 *   - no-cashback:  the API doesn't return it today (0 % or not listed).
 * Sort: supplement rate high → low, then unknown, then no cashback.
 * Estimates use only a price the user typed, rounded DOWN to the rupee.
 */
import type { FitnessStore } from '../api/fitnessStoresMapper';
import type { Brand } from '../data/catalog/types';
import { storeEntry } from '../data/fitnessStores';
import type { WhereToBuyStatus } from '../molecules/WhereToBuyRow';

export interface SellerRow {
  slug: string;
  name: string;
  logo?: string;
  status: WhereToBuyStatus;
  /** Supplement rate as a number (percent or rupees); null unless status is cashback. */
  rate: number | null;
  rateUnit: 'percent' | 'flat';
  /** "9%" / "1.5% on Food & Nutrition". */
  rateLabel?: string;
  boostedFrom?: string;
  estimate: number | null;
  note?: string;
  cashbackUrl?: string;
  /** "Flat 9% cashback on Nutrabay" — the transition / resume line. */
  offerLine?: string;
}

const RANK: Record<WhereToBuyStatus, number> = { cashback: 0, 'rate-unknown': 1, 'no-cashback': 2 };

/**
 * Each percent-rate seller's share of the best percent rate (0-1), so rows can
 * draw bars on one shared scale: the best row is a full bar, a store paying
 * half as much is half a bar. Rupee-flat, unknown and no-cashback rows get no
 * bar (they can't be compared on this scale).
 */
export function rateShares(rows: SellerRow[]): Map<string, number> {
  const pct = rows.filter((r) => r.status === 'cashback' && r.rateUnit === 'percent' && r.rate !== null);
  const max = Math.max(0, ...pct.map((r) => r.rate as number));
  const out = new Map<string, number>();
  if (max <= 0) return out;
  for (const r of pct) out.set(r.slug, (r.rate as number) / max);
  return out;
}

export function buildSellerRows(
  brand: Brand,
  stores: FitnessStore[] | undefined,
  typedPrice: number | null,
): SellerRow[] {
  const bySlug = new Map((stores ?? []).map((s) => [s.slug, s]));
  const rows: SellerRow[] = brand.soldAt.map((slug) => {
    const s = bySlug.get(slug);
    const name = s?.name ?? storeEntry(slug)?.name ?? slug;
    if (!s) {
      return { slug, name, status: 'no-cashback', rate: null, rateUnit: 'percent', estimate: null };
    }
    const onlyOn = storeEntry(slug)?.paysOnlyOnBrands;
    if (onlyOn && !onlyOn.includes(brand.id)) {
      // The store sells this brand but pays 0 % on it (its headline rate is
      // for its own brands). Never rank it as a cashback seller.
      return {
        slug,
        name,
        logo: s.logo,
        status: 'no-cashback',
        rate: null,
        rateUnit: s.rateUnit,
        estimate: null,
        note: `${name} pays cashback only on its own brands`,
      };
    }
    const entry = storeEntry(slug);
    if (entry?.zeroOnBrands?.includes(brand.id)) {
      return {
        slug,
        name,
        logo: s.logo,
        status: 'no-cashback',
        rate: null,
        rateUnit: s.rateUnit,
        estimate: null,
        note: `${name} pays 0% cashback on ${brand.name}`,
      };
    }
    if (entry?.headlineOwnBrandsOnly) {
      // Cashback applies, but the headline rate is for the store's own brands.
      return {
        slug,
        name,
        logo: s.logo,
        status: 'rate-unknown',
        rate: null,
        rateUnit: s.rateUnit,
        estimate: null,
        note: `${name}’s headline rate is for its own brands`,
        cashbackUrl: s.cashbackUrl,
        offerLine: `Cashback on ${name}`,
      };
    }
    if (s.supplementRate === null || onlyOn) {
      return {
        slug,
        name,
        logo: s.logo,
        status: 'rate-unknown',
        rate: null,
        rateUnit: s.rateUnit,
        estimate: null,
        cashbackUrl: s.cashbackUrl,
        offerLine: `Up to ${s.rateText} cashback on ${name}`,
      };
    }
    const rateLabel = s.supplementRateCategory
      ? `${s.supplementRateText} on ${s.supplementRateCategory}`
      : s.supplementRateText;
    const estimate =
      typedPrice && typedPrice > 0
        ? s.supplementRateUnit === 'percent'
          ? Math.floor((typedPrice * s.supplementRate) / 100)
          : s.supplementRate
        : null;
    return {
      slug,
      name,
      logo: s.logo,
      status: 'cashback',
      rate: s.supplementRate,
      rateUnit: s.supplementRateUnit,
      rateLabel,
      boostedFrom: !s.upTo && s.previousRateText ? s.previousRateText : undefined,
      estimate,
      note: s.supplementRateCategory ? `${name}’s rate for supplements` : undefined,
      cashbackUrl: s.cashbackUrl,
      offerLine: s.supplementRateCategory
        ? `${s.supplementRateText} cashback on ${s.supplementRateCategory}`
        : `Flat ${s.supplementRateText} cashback on ${name}`,
    };
  });
  return rows.sort((a, b) => {
    if (a.status !== b.status) return RANK[a.status] - RANK[b.status];
    if (a.status !== 'cashback') return a.name.localeCompare(b.name);
    if (a.rateUnit !== b.rateUnit) return a.rateUnit === 'percent' ? -1 : 1;
    return (b.rate ?? 0) - (a.rate ?? 0);
  });
}
