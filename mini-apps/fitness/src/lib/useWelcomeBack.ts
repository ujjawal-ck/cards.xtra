/**
 * useWelcomeBack — after a Shop & Earn click-out, when the user comes back to
 * GainKaro within 30 minutes, say what happens next (Figma 81:5558, P1-05):
 * "Shopped on {store}?" / "Your order shows as pending within 72 hours…".
 * Once per click-out. Mounted once in App.js.
 */
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { takeWelcomeBack } from './clickOutStore';
import { dialog } from './dialog';
import { analytics, Events } from '../analytics';

export function useWelcomeBack(): void {
  const wentAway = useRef(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        wentAway.current = true;
        return;
      }
      if (state !== 'active' || !wentAway.current) return;
      wentAway.current = false;
      void takeWelcomeBack().then((visit) => {
        if (!visit) return;
        analytics.track(Events.WELCOME_BACK_VIEW, { item_id: visit.slug });
        dialog.show({
          type: 'single',
          media: 'success',
          haptic: 'light',
          title: `Shopped on ${visit.name}?`,
          body: 'Your order shows as pending within 72 hours. You’ll see it in Earnings.',
          primaryLabel: 'Got it',
        });
      });
    });
    return () => sub.remove();
  }, []);
}
