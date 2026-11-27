/**
 * ProgressBar — a thin fill bar (Earnings "₹x of ₹250"). The fill grows from
 * 0 to its value over 600 ms the first time it shows; static under Reduce
 * Motion. Fill `cashback.default` on a `surface.sunken` track.
 */
import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, useReducedMotion, Easing } from 'react-native-reanimated';
import { colors, radius, spacing } from '../tokens';

const GROW_MS = 600;

export interface ProgressBarProps {
  /** 0–1. */
  value: number;
  accessibilityLabel?: string;
}

export function ProgressBar({ value, accessibilityLabel }: ProgressBarProps) {
  const reduce = useReducedMotion();
  const target = Math.max(0, Math.min(1, value));
  const w = useSharedValue(reduce ? target : 0);
  useEffect(() => {
    w.value = reduce ? target : withTiming(target, { duration: GROW_MS, easing: Easing.out(Easing.cubic) });
  }, [target, reduce, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      style={{ height: spacing[6], borderRadius: radius.full, backgroundColor: colors.surface.sunken, overflow: 'hidden' }}
    >
      <Animated.View style={[{ height: '100%', backgroundColor: colors.cashback.default }, fill]} />
    </View>
  );
}
