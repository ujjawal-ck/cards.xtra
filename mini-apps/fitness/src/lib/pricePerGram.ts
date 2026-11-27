/**
 * pricePerGram.ts — the protein calculator's maths.
 *
 * Works only from numbers the user can check: the product's label facts
 * (pack size, serving size, protein or creatine per serving) and the price
 * the user types in. Nothing here invents or stores a price.
 *
 * Results are "per label claim": the app does not test products.
 */

export interface LabelFacts {
  packGrams: number;
  servingGrams: number;
  activePerServingGrams: number;
}

export interface PriceBreakdown {
  servings: number;
  /** Total protein (or creatine) in the pack, grams, per label. */
  activeGrams: number;
  /** Rupees per gram of protein/creatine. */
  perGram: number;
  /** Rupees per serving. */
  perServing: number;
}

function valid(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

/** null when any input is missing, zero or not a number. */
export function priceBreakdown(price: number, facts: LabelFacts): PriceBreakdown | null {
  const { packGrams, servingGrams, activePerServingGrams } = facts;
  if (!valid(price) || !valid(packGrams) || !valid(servingGrams) || !valid(activePerServingGrams)) {
    return null;
  }
  if (activePerServingGrams > servingGrams) return null;
  const servings = packGrams / servingGrams;
  const activeGrams = servings * activePerServingGrams;
  return {
    servings,
    activeGrams,
    perGram: price / activeGrams,
    perServing: price / servings,
  };
}

/** Protein (or creatine) share of each scoop, as a whole percent. */
export function activePercent(facts: LabelFacts): number | null {
  if (!valid(facts.servingGrams) || !valid(facts.activePerServingGrams)) return null;
  return Math.round((facts.activePerServingGrams / facts.servingGrams) * 100);
}

/**
 * Estimated cashback on an order, in rupees rounded down to whole paise.
 * Only for percent rates; a flat-rupee rate is shown as-is by the caller.
 */
export function cashbackEstimate(price: number, ratePercent: number): number | null {
  if (!valid(price) || !valid(ratePercent)) return null;
  return Math.floor(price * ratePercent) / 100;
}

/** "₹2.45" style per-gram price, always two decimals. */
export function formatPerGram(rupees: number): string {
  if (!Number.isFinite(rupees)) return '';
  return `₹${rupees.toFixed(2)}`;
}

/** Parse what the user typed ("1,249", "₹ 2399.50") into rupees, or NaN. */
export function parseRupees(text: string): number {
  const cleaned = text.replace(/[₹,\s]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return NaN;
  return Number(cleaned);
}
