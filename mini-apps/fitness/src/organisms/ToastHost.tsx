/**
 * ToastHost — renders the current toast (lib/toast) at the bottom, above the
 * floating nav (spec §2.10). Fades and rises in; hides after 4 s; the
 * action ("Undo", "Compare") runs and closes it. Announced politely.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast } from '../molecules/Toast';
import { spacing, sizing, elevation } from '../tokens';
import { toast, type ToastOptions } from '../lib/toast';

const SHOW_MS = 4000;
const RISE = 16;

export function ToastHost() {
  const [t, setT] = useState<(ToastOptions & { id: number }) | null>(null);
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => toast.subscribe(setT), []);

  useEffect(() => {
    if (!t) return;
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    const timer = setTimeout(() => toast.hide(), SHOW_MS);
    return () => clearTimeout(timer);
  }, [t, anim]);

  if (!t) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: spacing[16],
        right: spacing[16],
        // Above the floating bottom nav.
        bottom: insets.bottom + sizing.bottomNavHeight + spacing[24],
      }}
    >
      <Animated.View
        accessibilityLiveRegion="polite"
        style={{
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] }) }],
        }}
      >
        <Toast
          message={t.text}
          tone={t.tone ?? 'brand'}
          // Lift it off the page (needs the toast's own background on Android).
          style={elevation.light.md}
          action={t.actionLabel ? 'single' : 'none'}
          actionLabel={t.actionLabel}
          onActionPress={() => {
            toast.hide();
            t.onAction?.();
          }}
          onDismiss={() => toast.hide()}
        />
      </Animated.View>
    </View>
  );
}
