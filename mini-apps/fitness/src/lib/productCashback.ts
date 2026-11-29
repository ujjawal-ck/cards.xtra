/**
 * productCashback.ts — what cashback a feed product earns, joined from two
 * live sources: the product (partner, brand, category path, price) and the
 * CashKaro store payload (rate rows with their own wording). Nothing here
 * names a store, a brand or a percentage:
 *   - the store is the CashKaro store whose name matches the product's partner;
 *   - the rate is the best row whose wording covers the product's brand or any
 *     word of its category path (lib/rateScope);
 *   - the estimate is the price times that rate, rounded DOWN to the rupee.
 *
 * Statuses: 'cashback' (a row covers it), 'rate-unknown' (the store pays, but
 * no row says it covers this product), 'no-cashback' (CashKaro has no paying
 * store for this retailer).
 */
import type { FitnessStore } from '../api/fitnessStoresMapper';
import { bestCoveringRow } from './rateScope';

export interface ProductLike {
  partner: string;
  brand: string;
  categoryPath: string[];
  price: number | null;
}

export type ProductCashback =
  | { status: 'cashback'; store: FitnessStore; rate: number; unit: 'percent' | 'flat'; rateText: string; estimate: number | null; condition: string }
  | { status: 'rate-unknown'; store: FitnessStore; note: string }
  | { status: 'no-cashback' };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

export function storeForPartner(partner: string, stores: FitnessStore[] | undefined): FitnessStore | undefined {
  const p = norm(partner);
  return stores?.find((s) => norm(s.name) === p);
}

export function productCashback(p: ProductLike, stores: FitnessStore[] | undefined): ProductCashback {
  const store = storeForPartner(p.partner, stores);
  if (!store) return { status: 'no-cashback' };
  const terms = [p.brand, ...p.categoryPath].filter((t) => t && t.trim().length >= 3);
  const hit = bestCoveringRow(store.rateRows, terms);
  if (!hit) {
    // One row: quote its own wording. Several rows and none names this
    // product: say so, rather than quote a row that is about something else.
    const said = store.rateRows.length === 1 ? store.rateRows[0].details : '';
    return {
      status: 'rate-unknown',
      store,
      note: said
        ? `The listed rate is for ${said.replace(/^cashback\s+(on|for)\s+/i, '')}`
        : 'No listed rate names this category',
    };
  }
  const { row } = hit;
  const pretty = String(parseFloat(row.amount.toFixed(2)));
  const estimate =
    p.price && p.price > 0 ? (row.unit === 'percent' ? Math.floor((p.price * row.amount) / 100) : Math.floor(row.amount)) : null;
  return {
    status: 'cashback',
    store,
    rate: row.amount,
    unit: row.unit,
    rateText: row.unit === 'flat' ? `₹${pretty}` : `${pretty}%`,
    estimate,
    condition: /new\s+(users?|customers?)/i.test(row.details) ? 'New users only' : '',
  };
}

/** Price after the estimated cashback (never below zero), or null when unknown. */
export function priceAfterCashback(price: number | null, c: ProductCashback): number | null {
  if (price === null || c.status !== 'cashback' || c.estimate === null) return null;
  return Math.max(0, price - c.estimate);
}
