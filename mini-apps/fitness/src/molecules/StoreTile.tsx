/**
 * StoreTile — one partner store in a grid: logo, name and its live cashback
 * rate. A boosted rate shows the previous rate struck through.
 */
import React from 'react';
import { Pressable, View, StyleProp, ViewStyle } from 'react-native';
import { Text, BrandLogoTile } from '../atoms';
import { colors, spacing, radius, borderWidth } from '../tokens';
import { images } from '../assets/images';
import type { FitnessStore } from '../api/fitnessStoresMapper';

export interface StoreTileProps {
  store: FitnessStore;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function StoreTile({ store, onPress, style }: StoreTileProps) {
  const rateLabel = `${store.upTo ? 'Up to ' : ''}${store.rateText} cashback`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${store.name}, ${rateLabel}`}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          backgroundColor: pressed ? colors.surface.sunken : colors.surface.default,
          borderRadius: radius.lg,
          borderWidth: borderWidth.thin,
          borderColor: colors.border.subtle3,
          padding: spacing[12],
          gap: spacing[8],
        },
        style,
      ]}
    >
      <View accessible={false}>
        <BrandLogoTile source={store.logo ? { uri: store.logo } : images.logos.darkSmall} size="40" />
      </View>
      <Text variant="body14SemiBold" color={colors.text.primary} numberOfLines={1}>
        {store.name}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing[4], flexWrap: 'wrap' }}>
        {store.previousRateText ? (
          <Text
            variant="body12Medium"
            color={colors.text.tertiary}
            style={{ textDecorationLine: 'line-through' }}
          >
            {store.previousRateText}
          </Text>
        ) : null}
        <Text variant="body12SemiBold" color={colors.cashback.default}>
          {rateLabel}
        </Text>
      </View>
    </Pressable>
  );
}
