/**
 * SkeletonBlock — a loading placeholder shaped like the content it stands in
 * for (spec §2.2 LOAD). Shimmers on a 1.2 s loop; static when the user has
 * Reduce Motion on. Never stands in for a ₹ amount as "₹0".
 */
import React, { useEffect } from 'react';
import type { StyleProp, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useReducedMotion,
  Easing,
} from 'react-native-reanimated';
import { colors, radius as radii, opacity } from '../tokens';

export interface SkeletonBlockProps {
  width: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

const SHIMMER_MS = 600; // half of the 1.2 s loop

export function SkeletonBlock({ width, height, radius = radii.sm, style }: SkeletonBlockProps) {
  const reduceMotion = useReducedMotion();
  const fade = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    fade.value = withRepeat(
      withTiming(opacity[50], { duration: SHIMMER_MS, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [reduceMotion, fade]);

  const animated = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.surface.sunken },
        animated,
        style,
      ]}
    />
  );
}
