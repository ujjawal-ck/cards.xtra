/**
 * rateScope.ts — decide, from a rate row's own wording, whether that rate
 * applies to a product. Nothing here names a store or a brand: CashKaro's rate
 * rows say what they cover ("Cashback on all orders", "Cashback on Hyuga Brand
 * Products", "…(Sports, Food & Nutrition)"), and the product says what it is
 * (its brand name and its category words). Pure functions, unit-tested.
 *
 * Verdicts:
 *   all      the row covers everything ("all orders", "all products", "sitewide")
 *   match    the row names the product's brand or one of its category words
 *   no       the row names something else ("Hyuga Brand Products" for a
 *            Optimum Nutrition tub): it does NOT apply, so we show no rate
 *   unknown  the row has no wording to judge by
 */

export type RateCoverage = 'all' | 'match' | 'no' | 'unknown';

const GENERAL = /\b(all|any|every)\s+(the\s+)?(orders?|products?|purchases?|items?|categories)\b|\bsite-?wide\b|\bentire\s+(store|site)\b/i;

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9&]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** What a rate row covers for a product with these terms (brand name, category words). */
export function coverageOf(details: string | undefined | null, terms: string[]): RateCoverage {
  const text = (details ?? '').trim();
  if (!text) return 'unknown';
  if (GENERAL.test(text)) return 'all';
  const hay = ` ${norm(text)} `;
  for (const t of terms) {
    const n = norm(t);
    if (n.length >= 3 && hay.includes(` ${n} `)) return 'match';
    if (n.length >= 4 && hay.includes(n)) return 'match';
  }
  return 'no';
}

/** A short condition worth showing next to the rate, taken from the row's own words ("New users only"). */
export function rateCondition(details: string | undefined | null): string {
  const text = details ?? '';
  if (/new\s+(users?|customers?)/i.test(text)) return 'New users only';
  return '';
}

export interface RateRowLike {
  amount: number;
  unit: 'percent' | 'flat';
  details: string;
}

/**
 * The best row that applies to these terms: percent beats flat, then the
 * highest amount. Returns null when no row covers the product.
 */
export function bestCoveringRow<T extends RateRowLike>(rows: T[], terms: string[]): { row: T; coverage: RateCoverage } | null {
  let best: { row: T; coverage: RateCoverage } | null = null;
  for (const row of rows) {
    if (!(row.amount > 0)) continue;
    const coverage = coverageOf(row.details, terms);
    if (coverage !== 'all' && coverage !== 'match') continue;
    if (
      !best ||
      (row.unit === 'percent' && best.row.unit === 'flat') ||
      (row.unit === best.row.unit && row.amount > best.row.amount)
    ) {
      best = { row, coverage };
    }
  }
  return best;
}
