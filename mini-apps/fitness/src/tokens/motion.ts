/**
 * motion.ts — press feedback values (spec §2.13). Buttons scale to
 * `pressScale`; larger tappable cards to `pressScaleCard` so they don't
 * look like they jump.
 */
export const motion = {
  pressScale: 0.97,
  pressScaleCard: 0.98,
  /** ms to wait after the last keystroke before celebrating a result
   *  (success tap + analytics), so "1", "12", "129" don't each fire. */
  settleDelay: 700,
} as const;
