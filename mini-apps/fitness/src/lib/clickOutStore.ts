/**
 * clickOutStore.ts — what the click-out loop remembers on the device (spec
 * §3.3). Small JSON blobs in SecureStore; every read tolerates a missing or
 * corrupt value.
 *
 *   - Resume target (P0-06): the store a guest tried to Shop & Earn at before
 *     logging in. Kept 30 minutes; the store page offers "Continue to …".
 *   - Click-out log (P1-05): the last few store visits, newest first, for the
 *     welcome-back dialog (and later "Your stores" / "Recent store visits").
 *   - Pre-click guidance (P1-04): shown for the first 3 Shop & Earn taps, then
 *     once a month per store.
 */
import * as SecureStore from 'expo-secure-store';

const RESUME_KEY = 'gk_clickout_resume';
const LOG_KEY = 'gk_clickout_log';
const GUIDE_KEY = 'gk_preclick_guide';

export const RESUME_TTL_MS = 30 * 60 * 1000;
export const WELCOME_BACK_WINDOW_MS = 30 * 60 * 1000;
const LOG_MAX = 6;
const GUIDE_FIRST_TAPS = 3;
const GUIDE_REPEAT_MS = 30 * 24 * 60 * 60 * 1000;

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    if (value === null) await SecureStore.deleteItemAsync(key);
    else await SecureStore.setItemAsync(key, JSON.stringify(value));
  } catch {
    // Storage is best effort; the flow still works without it.
  }
}

// ── Resume after login ──────────────────────────────────────────────────

export interface ResumeTarget {
  slug: string;
  name: string;
  /** "Flat 7% cashback on MuscleBlaze". */
  rateLine?: string;
  at: number;
}

let resumeMemory: ResumeTarget | null = null;

export async function saveResumeTarget(target: Omit<ResumeTarget, 'at'>, now = Date.now()): Promise<void> {
  resumeMemory = { ...target, at: now };
  await writeJson(RESUME_KEY, resumeMemory);
}

/** The pending target if it is fresh (≤ 30 min), else null (and cleared). */
export async function loadResumeTarget(now = Date.now()): Promise<ResumeTarget | null> {
  const t = resumeMemory ?? (await readJson<ResumeTarget>(RESUME_KEY));
  if (!t || typeof t.slug !== 'string' || now - t.at > RESUME_TTL_MS) {
    if (t) await clearResumeTarget();
    return null;
  }
  resumeMemory = t;
  return t;
}

export async function clearResumeTarget(): Promise<void> {
  resumeMemory = null;
  await writeJson(RESUME_KEY, null);
}

// ── Click-out log ───────────────────────────────────────────────────────

export interface ClickOutVisit {
  slug: string;
  name: string;
  /** Store logo URL when known. */
  logo?: string;
  at: number;
  /** Set once the welcome-back dialog has been shown for this visit. */
  welcomed?: boolean;
}

export async function loadClickOutLog(): Promise<ClickOutVisit[]> {
  const log = await readJson<ClickOutVisit[]>(LOG_KEY);
  return Array.isArray(log) ? log.filter((v) => v && typeof v.slug === 'string') : [];
}

export async function recordClickOut(slug: string, name: string, now = Date.now(), logo?: string): Promise<void> {
  const log = await loadClickOutLog();
  const next = [{ slug, name, logo, at: now }, ...log.filter((v) => v.slug !== slug)].slice(0, LOG_MAX);
  await writeJson(LOG_KEY, next);
}

/**
 * The visit to welcome back for, if the latest click-out was within 30
 * minutes and hasn't been welcomed yet. Marks it welcomed (once per visit).
 */
export async function takeWelcomeBack(now = Date.now()): Promise<ClickOutVisit | null> {
  const log = await loadClickOutLog();
  const latest = log[0];
  if (!latest || latest.welcomed || now - latest.at > WELCOME_BACK_WINDOW_MS) return null;
  log[0] = { ...latest, welcomed: true };
  await writeJson(LOG_KEY, log);
  return latest;
}

// ── Pre-click guidance ──────────────────────────────────────────────────

interface GuideState {
  taps: number;
  lastShownByStore: Record<string, number>;
}

/** Whether to show the "Before you shop" sheet for this tap; records it when true. */
export async function shouldShowPreClick(slug: string, now = Date.now()): Promise<boolean> {
  const s = (await readJson<GuideState>(GUIDE_KEY)) ?? { taps: 0, lastShownByStore: {} };
  const last = s.lastShownByStore?.[slug];
  const show = (s.taps ?? 0) < GUIDE_FIRST_TAPS || last === undefined || now - last > GUIDE_REPEAT_MS;
  const next: GuideState = {
    taps: (s.taps ?? 0) + 1,
    lastShownByStore: show ? { ...(s.lastShownByStore ?? {}), [slug]: now } : s.lastShownByStore ?? {},
  };
  await writeJson(GUIDE_KEY, next);
  return show;
}
