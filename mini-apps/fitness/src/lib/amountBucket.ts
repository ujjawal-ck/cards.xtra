/** Bucket a rupee amount for analytics: never send the exact amount (P0-08). */
export function amountBucket(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n < 250) return '1-249';
  if (n < 1000) return '250-999';
  return '1000+';
}

/** Fallback minimum withdrawal when the API doesn't say (PM review). */
export const DEFAULT_MINIMUM_WITHDRAWAL = 250;
