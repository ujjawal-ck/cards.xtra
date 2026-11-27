/**
 * compareStore.ts — up to 3 products the user is comparing (spec §3.5,
 * P1-13). Session memory only. Each product keeps its own typed price in
 * lib/typedPrices; this list only holds which products are in compare.
 */
import { useEffect, useState } from 'react';

export const COMPARE_MAX = 3;

let ids: string[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Adds a product; returns false when compare is already full. */
export function addToCompare(productId: string): boolean {
  if (ids.includes(productId)) return true;
  if (ids.length >= COMPARE_MAX) return false;
  ids = [...ids, productId];
  emit();
  return true;
}

export function removeFromCompare(productId: string): void {
  ids = ids.filter((x) => x !== productId);
  emit();
}

export function clearCompare(): void {
  ids = [];
  emit();
}

/** Restore a previous list (Undo after Clear / Remove). */
export function restoreCompare(previous: string[]): void {
  ids = previous.slice(0, COMPARE_MAX);
  emit();
}

export function compareIds(): string[] {
  return ids;
}

export function useCompare(): string[] {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return ids;
}
