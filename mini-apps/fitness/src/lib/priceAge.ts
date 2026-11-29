/**
 * priceAge.ts — how old a scraped price is, in words that never mislead.
 * A price is "fresh" within 72 hours; older prices stay visible but say their
 * date and warn that the store may have changed them.
 */
export const STALE_AFTER_MS = 72 * 60 * 60 * 1000;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseScrapedAt(value: string | null | undefined): number | null {
  if (!value) return null;
  const t = Date.parse(value.includes('T') ? value : value.replace(' ', 'T') + 'Z');
  return Number.isFinite(t) ? t : null;
}

export interface PriceAge {
  /** "Price checked today" / "Price from 20 Nov". Empty when unknown. */
  label: string;
  stale: boolean;
}

export function priceAge(scrapedAt: string | null | undefined, now: number = Date.now()): PriceAge {
  const t = parseScrapedAt(scrapedAt);
  if (t === null) return { label: '', stale: false };
  const age = now - t;
  if (age < STALE_AFTER_MS) {
    const hours = Math.max(1, Math.round(age / 3_600_000));
    return { label: hours < 24 ? `Price checked ${hours} h ago` : 'Price checked yesterday', stale: false };
  }
  const d = new Date(t);
  return { label: `Price from ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, stale: true };
}
