/**
 * motion.ts — press feedback values (spec §2.13). Buttons scale to
 * `pressScale`; larger tappable cards to `pressScaleCard` so they don't
 * look like they jump.
 */
export const motion = {
  pressScale: 0.97,
  pressScaleCard: 0.98,
} as const;
