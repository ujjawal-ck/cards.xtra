/**
 * watchedBrands.ts — the brands a user chose to watch, kept on the device.
 * It is the first investment in the app and the return loop: Home shows each
 * watched brand's best store today and says when that rate has changed since
 * the user last looked ("5% to 7%"). The rate itself is always live from the
 * store payloads; only the brand id and the last rate the user SAW are stored.
 * No server, no account: nothing leaves the phone.
 */
import { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const KEY = 'gk_watched_brands';
const MAX = 8;

export interface WatchedBrand {
  brandId: string;
  /** Best percent rate the user last saw for this brand, and where. */
  seenRate: number | null;
  seenStoreSlug: string | null;
  savedAt: number;
}

let cache: WatchedBrand[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function persist(): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(cache));
  } catch {
    // best effort
  }
}

export async function loadWatchedBrands(): Promise<WatchedBrand[]> {
  if (loaded) return cache;
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed) ? parsed.filter((b) => b && typeof b.brandId === 'string').slice(0, MAX) : [];
  } catch {
    cache = [];
  }
  loaded = true;
  emit();
  return cache;
}

/** Add a brand, remembering the rate being shown right now. Returns false when the list is full. */
export async function watchBrand(brandId: string, seenRate: number | null, seenStoreSlug: string | null): Promise<boolean> {
  await loadWatchedBrands();
  if (cache.some((b) => b.brandId === brandId)) return true;
  if (cache.length >= MAX) return false;
  cache = [{ brandId, seenRate, seenStoreSlug, savedAt: Date.now() }, ...cache];
  emit();
  await persist();
  return true;
}

export async function unwatchBrand(brandId: string): Promise<void> {
  await loadWatchedBrands();
  cache = cache.filter((b) => b.brandId !== brandId);
  emit();
  await persist();
}

/** The user has now seen this rate (opened the brand page): it becomes the new baseline. */
export async function markSeen(brandId: string, rate: number | null, storeSlug: string | null): Promise<void> {
  await loadWatchedBrands();
  const i = cache.findIndex((b) => b.brandId === brandId);
  if (i < 0) return;
  if (cache[i].seenRate === rate && cache[i].seenStoreSlug === storeSlug) return;
  cache = cache.map((b, j) => (j === i ? { ...b, seenRate: rate, seenStoreSlug: storeSlug } : b));
  emit();
  await persist();
}

export function useWatchedBrands(): WatchedBrand[] {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    void loadWatchedBrands();
    return () => {
      listeners.delete(l);
    };
  }, []);
  return cache;
}

export type RateChange = { kind: 'up' | 'down'; from: number; to: number } | { kind: 'same' } | { kind: 'new' } | { kind: 'unknown' };

/** How the best rate moved since the user last saw it. Needs both numbers to claim a change. */
export function rateChange(seen: number | null, now: number | null): RateChange {
  if (now === null) return { kind: 'unknown' };
  if (seen === null) return { kind: 'new' };
  if (Math.abs(now - seen) < 0.005) return { kind: 'same' };
  return now > seen ? { kind: 'up', from: seen, to: now } : { kind: 'down', from: seen, to: now };
}
