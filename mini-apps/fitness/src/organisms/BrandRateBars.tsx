/**
 * BrandRateBars — Home's answer to "which store pays most for my brand?".
 * One row per brand that has a live percent rate: brand name, the store that
 * pays it, a bar on a shared scale (the best brand is a full bar) and the rate
 * as a big numeral. Rates come only from the live CashKaro list; a brand with
 * no live rate is not shown. Tapping a row opens the brand's store ladder.
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Text, ProgressBar } from '../atoms';
import { colors, spacing, radius, borderWidth, elevation, motion, layout } from '../tokens';
import type { TopRate } from '../lib/catalogRates';

export interface BrandRateBarRow {
  brandId: string;
  brandName: string;
  storeName: string;
  rate: TopRate;
  rateText: string;
}

export interface BrandRateBarsProps {
  rows: BrandRateBarRow[];
  onPressBrand: (brandId: string) => void;
}

export function BrandRateBars({ rows, onPressBrand }: BrandRateBarsProps) {
  const pct = rows.filter((r) => r.rate.unit === 'percent');
  const max = Math.max(0, ...pct.map((r) => r.rate.value));
  if (pct.length === 0 || max <= 0) return null;
  return (
    <View style={{ marginHorizontal: spacing[16], gap: spacing[8] }}>
      <View style={{ gap: spacing[2] }}>
        <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
          Best cashback by brand
        </Text>
        <Text variant="body12Regular" color={colors.text.secondary}>
          Live rate at the best store. Bars share one scale.
        </Text>
      </View>
      <View
        style={{
          borderRadius: radius.xl,
          backgroundColor: colors.surface.default,
          borderWidth: borderWidth.thin,
          borderColor: colors.border.subtle3,
          paddingHorizontal: spacing[16],
          ...elevation.light.sm,
        }}
      >
        {pct.map((r, i) => (
          <Pressable
            key={r.brandId}
            accessibilityRole="button"
            accessibilityLabel={`${r.brandName}, ${r.rateText} cashback at ${r.storeName}. See all stores`}
            onPress={() => onPressBrand(r.brandId)}
            style={({ pressed }) => ({
              minHeight: layout.hitTarget,
              paddingVertical: spacing[12],
              gap: spacing[6],
              borderTopWidth: i === 0 ? 0 : borderWidth.thin,
              borderTopColor: colors.border.subtle3,
              transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
            })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing[12] }}>
              <View style={{ flex: 1 }}>
                <Text variant="body16SemiBold" color={colors.text.primary}>
                  {r.brandName}
                </Text>
                <Text variant="body12Regular" color={colors.text.secondary}>
                  at {r.storeName}
                </Text>
              </View>
              <Text variant="heading24Bold" color={colors.cashback.text}>
                {r.rateText}
              </Text>
            </View>
            <ProgressBar value={r.rate.value / max} accessibilityLabel={`${Math.round((r.rate.value / max) * 100)}% of the best rate`} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
