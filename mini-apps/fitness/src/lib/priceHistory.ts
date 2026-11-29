/**
 * priceHistory.ts — what a product's scrape history can honestly say.
 * "Lowest in 30 days" needs real evidence: at least 5 readings spread over at
 * least 14 days inside the window, and today's price within ₹1 of the lowest.
 * With less than that we say nothing, never a one-point chart or a guess.
 */
import type { PricePoint } from '../api/products';

const DAY = 24 * 60 * 60 * 1000;
export const MIN_READINGS = 5;
export const MIN_SPAN_DAYS = 14;

export interface PriceStats {
  readings: number;
  spanDays: number;
  low: number | null;
  high: number | null;
  /** True only when the evidence rule above holds and the latest price is at the low. */
  isLowest30: boolean;
  /** True when there is enough history to draw a line at all. */
  enoughToDraw: boolean;
}

function parse(at: string | null): number | null {
  if (!at) return null;
  const t = Date.parse(at.includes('T') ? at : at.replace(' ', 'T') + 'Z');
  return Number.isFinite(t) ? t : null;
}

export function priceStats(points: PricePoint[], now: number = Date.now()): PriceStats {
  const inWindow = points
    .map((p) => ({ t: parse(p.at), price: p.price }))
    .filter((p): p is { t: number; price: number } => p.t !== null && now - p.t <= 30 * DAY)
    .sort((a, b) => a.t - b.t);
  if (inWindow.length === 0) {
    return { readings: 0, spanDays: 0, low: null, high: null, isLowest30: false, enoughToDraw: false };
  }
  const prices = inWindow.map((p) => p.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const spanDays = Math.floor((inWindow[inWindow.length - 1].t - inWindow[0].t) / DAY);
  const enough = inWindow.length >= MIN_READINGS && spanDays >= MIN_SPAN_DAYS;
  const latest = inWindow[inWindow.length - 1].price;
  return {
    readings: inWindow.length,
    spanDays,
    low,
    high,
    isLowest30: enough && latest <= low + 1,
    enoughToDraw: enough,
  };
}
