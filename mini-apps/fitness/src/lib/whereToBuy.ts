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
import { SUPPLEMENT_TERMS } from '../data/shelfTerms';
import { bestCoveringRow, rateCondition } from './rateScope';

const CATEGORY_WORDS = /food\s*&\s*nutrition|sports\s+nutrition|health\s*&\s*wellness|supplements?|nutrition|protein/i;
function rowCategoryOf(details: string): string {
  const m = details.match(CATEGORY_WORDS);
  return m ? m[0] : '';
}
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
    // Which of the store's own rate rows applies to THIS brand is decided from
    // the row's wording (lib/rateScope), never from a store or brand name here.
    const hit = bestCoveringRow(s.rateRows, [brand.name, ...SUPPLEMENT_TERMS]);
    if (!hit) {
      // The store pays cashback, but no row says it covers this brand
      // ("Cashback on Hyuga Brand Products"): show no rate, in the API's words.
      const said = s.rateRows[0]?.details;
      return {
        slug,
        name,
        logo: s.logo,
        status: 'rate-unknown',
        rate: null,
        rateUnit: s.rateUnit,
        estimate: null,
        note: said ? `The listed rate is for ${said.replace(/^cashback\s+(on|for)\s+/i, '')}` : undefined,
        cashbackUrl: s.cashbackUrl,
        offerLine: `Cashback on ${name}`,
      };
    }
    const row = hit.row;
    const rowCategory = hit.coverage === 'match' ? rowCategoryOf(row.details) : '';
    const condition = rateCondition(row.details);
    const rateText = row.unit === 'flat' ? `₹${parseFloat(row.amount.toFixed(2))}` : `${parseFloat(row.amount.toFixed(2))}%`;
    const rateLabel = rowCategory ? `${rateText} on ${rowCategory}` : rateText;
    const estimate =
      typedPrice && typedPrice > 0
        ? row.unit === 'percent'
          ? Math.floor((typedPrice * row.amount) / 100)
          : row.amount
        : null;
    return {
      slug,
      name,
      logo: s.logo,
      status: 'cashback',
      rate: row.amount,
      rateUnit: row.unit,
      rateLabel,
      boostedFrom: !s.upTo && s.previousRateText && row === s.rateRows[0] ? s.previousRateText : undefined,
      estimate,
      note: condition || (rowCategory ? `${name}’s rate for supplements` : undefined),
      cashbackUrl: s.cashbackUrl,
      offerLine: rowCategory ? `${rateText} cashback on ${rowCategory}` : `Flat ${rateText} cashback on ${name}`,
    };
  });
  return rows.sort((a, b) => {
    if (a.status !== b.status) return RANK[a.status] - RANK[b.status];
    if (a.status !== 'cashback') return a.name.localeCompare(b.name);
    if (a.rateUnit !== b.rateUnit) return a.rateUnit === 'percent' ? -1 : 1;
    return (b.rate ?? 0) - (a.rate ?? 0);
  });
}
