/**
 * StoreTile — a fitness store in a 2-column grid (Figma all-stores 67:5731,
 * spec §2.6). White tile, border, radius 12 · logo on a muted panel ·
 * "Higher rate" pill when the store raised its rate · clean store name
 * (wraps, never truncates) · struck old rate + rate in Saffron 700 · Cobalt
 * "Shop & Earn" (36, full width) when a tracked link exists.
 * Tapping the tile opens the store page; the button goes straight to
 * Shop & Earn.
 */
import React from 'react';
import { Pressable, View, Image, StyleProp, ViewStyle } from 'react-native';
import { Text, Button, RemoteImage } from '../atoms';
import { colors, spacing, radius, borderWidth, mediaSize, motion } from '../tokens';
import type { FitnessStore } from '../api/fitnessStoresMapper';

/** Logo panel height (Figma 80). */
const LOGO_PANEL_H = spacing[80];

export interface StoreTileProps {
  store: FitnessStore;
  onPress?: () => void;
  onShopAndEarn?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function StoreTile({ store, onPress, onShopAndEarn, style }: StoreTileProps) {
  const rateLabel = `${store.upTo ? 'Up to' : 'Flat'} ${store.rateText} cashback`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${store.name}, ${rateLabel}${store.previousRateText ? `, up from ${store.previousRateText}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
          borderRadius: radius.lg,
          borderWidth: borderWidth.thin,
          borderColor: colors.border.default,
          padding: spacing[12],
          gap: spacing[8],
        },
        style,
      ]}
    >
      <View
        style={{
          height: LOGO_PANEL_H,
          borderRadius: radius.sm,
          backgroundColor: colors.background.muted,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing[8],
        }}
      >
        {store.logo ? (
          <View
            style={{
              width: '100%',
              height: '100%',
              borderRadius: radius.sm,
              backgroundColor: colors.surface.default,
              padding: spacing[8],
            }}
          >
            <RemoteImage source={{ uri: store.logo }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
          </View>
        ) : (
          <Text variant="heading20Bold" color={colors.text.secondary}>
            {store.name.charAt(0)}
          </Text>
        )}
        {store.previousRateText ? (
          <View
            style={{
              position: 'absolute',
              top: spacing[4],
              left: spacing[4],
              paddingHorizontal: spacing[8],
              paddingVertical: spacing[2],
              borderRadius: radius.full,
              backgroundColor: colors.feedback.success.subtle,
            }}
          >
            <Text variant="caption10SemiBold" color={colors.feedback.success.text}>
              Higher rate
            </Text>
          </View>
        ) : null}
      </View>
      <Text variant="body14SemiBold" color={colors.text.primary}>
        {store.name}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing[4], flexWrap: 'wrap', flexGrow: 1 }}>
        {store.previousRateText ? (
          <Text variant="body12Medium" color={colors.text.secondary} style={{ textDecorationLine: 'line-through' }}>
            {store.previousRateText}
          </Text>
        ) : null}
        <Text variant="body14SemiBold" color={colors.cashback.text}>
          {rateLabel}
        </Text>
      </View>
      {onShopAndEarn ? (
        <Button
          label="Shop & Earn"
          variant="solid"
          tone="accent"
          size={36}
          fullWidth
          onPress={onShopAndEarn}
          accessibilityLabel={`Shop & Earn on ${store.name}`}
        />
      ) : null}
    </Pressable>
  );
}
