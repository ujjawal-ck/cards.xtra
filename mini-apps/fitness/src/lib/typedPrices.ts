/**
 * typedPrices.ts — prices the user typed this session, per product (spec
 * decision 6). The app never stores or fetches prices: ₹ per gram and
 * cashback estimates appear only for a product whose price the user typed.
 * Memory only; cleared when the app restarts.
 */
import { useEffect, useState } from 'react';

const prices = new Map<string, number>();
const listeners = new Set<() => void>();

export function setTypedPrice(productId: string, price: number | null): void {
  if (price && price > 0) prices.set(productId, price);
  else prices.delete(productId);
  listeners.forEach((l) => l());
}

export function getTypedPrice(productId: string): number | null {
  return prices.get(productId) ?? null;
}

/** Re-renders when any typed price changes. */
export function useTypedPrices(): ReadonlyMap<string, number> {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return prices;
}
