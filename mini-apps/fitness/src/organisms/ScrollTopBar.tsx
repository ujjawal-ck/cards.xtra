/**
 * ScrollTopBar — a solid bar that fades in at the top of a full-bleed
 * screen once its content scrolls under the status bar (and, when the
 * screen has floating round buttons, under those too). Text never runs
 * under the clock or behind the back / share buttons.
 *
 * Usage:
 *   const { scrollY, onScroll } = useScrollY();
 *   <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>…
 *   <ScrollTopBar scrollY={scrollY} fadeAt={HERO_H} withHeader title="…" />
 *   …then the floating MastheadHeader, so its buttons sit on top.
 */
import React, { useRef } from 'react';
import { Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../atoms';
import { colors, spacing, iconSize, borderWidth, elevation } from '../tokens';

/** Height of the floating MastheadHeader row (40 dp button + 12 dp above and below). */
export const FLOATING_HEADER_H = iconSize[40] + spacing[12] * 2;
/** Scroll distance over which the bar fades from clear to solid. */
const FADE_DISTANCE = spacing[64];

export function useScrollY() {
  const scrollY = useRef(new Animated.Value(0)).current;
  const onScroll = useRef(
    Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true }),
  ).current;
  return { scrollY, onScroll };
}

export interface ScrollTopBarProps {
  scrollY: Animated.Value;
  /** Scroll offset (dp) at which the bar is fully solid, e.g. the hero height. */
  fadeAt: number;
  /** Also cover the floating back / share row under the status bar. */
  withHeader?: boolean;
  /** Shown in the bar once solid (screen name, store name, product name). */
  title?: string;
}

export function ScrollTopBar({ scrollY, fadeAt, withHeader, title }: ScrollTopBarProps) {
  const insets = useSafeAreaInsets();
  const end = Math.max(fadeAt, FADE_DISTANCE);
  const opacity = scrollY.interpolate({
    inputRange: [end - FADE_DISTANCE, end],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: insets.top + (withHeader ? FLOATING_HEADER_H : 0),
        paddingTop: insets.top,
        justifyContent: 'center',
        backgroundColor: colors.surface.default,
        borderBottomWidth: borderWidth.thin,
        borderBottomColor: colors.border.subtle3,
        opacity,
        ...elevation.light.sm,
      }}
    >
      {withHeader && title ? (
        <Text
          variant="body16SemiBold"
          color={colors.text.primary}
          numberOfLines={1}
          align="center"
          style={{ paddingHorizontal: iconSize[40] + spacing[16] * 2 }}
        >
          {title}
        </Text>
      ) : null}
    </Animated.View>
  );
}
