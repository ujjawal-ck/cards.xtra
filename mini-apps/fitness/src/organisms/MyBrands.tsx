/**
 * MyBrands — Home's "Your brands": each brand the user chose to watch, with
 * the store that pays most for it TODAY (live payload) and, when that rate
 * moved since they last looked, how ("5% to 7%"). This is the return loop that
 * runs on real data only. Hidden when nothing is watched.
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../atoms';
import { colors, spacing, radius, borderWidth, layout, motion } from '../tokens';
import { rateChange, type RateChange } from '../lib/watchedBrands';

export interface MyBrandRow {
  brandId: string;
  brandName: string;
  storeName: string;
  /** Best percent rate now, or null when no live rate covers the brand. */
  rateText: string | null;
  change: RateChange;
}

export interface MyBrandsProps {
  rows: MyBrandRow[];
  onPressBrand: (brandId: string) => void;
}

function changeLine(c: RateChange): string | null {
  if (c.kind === 'up') return `Up from ${parseFloat(c.from.toFixed(2))}% since you last looked`;
  if (c.kind === 'down') return `Down from ${parseFloat(c.from.toFixed(2))}% since you last looked`;
  return null;
}

export function MyBrands({ rows, onPressBrand }: MyBrandsProps) {
  if (rows.length === 0) return null;
  return (
    <View style={{ marginHorizontal: spacing[16], gap: spacing[8] }}>
      <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
        Your brands
      </Text>
      <View
        style={{
          borderRadius: radius.xl,
          backgroundColor: colors.surface.default,
          borderWidth: borderWidth.thin,
          borderColor: colors.border.subtle3,
          paddingHorizontal: spacing[16],
        }}
      >
        {rows.map((r, i) => {
          const line = changeLine(r.change);
          return (
            <Pressable
              key={r.brandId}
              accessibilityRole="button"
              accessibilityLabel={`${r.brandName}, ${r.rateText ? `${r.rateText} at ${r.storeName}` : 'no live rate'}${line ? `, ${line}` : ''}`}
              onPress={() => onPressBrand(r.brandId)}
              style={({ pressed }) => ({
                minHeight: layout.hitTarget,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing[12],
                paddingVertical: spacing[12],
                borderTopWidth: i === 0 ? 0 : borderWidth.thin,
                borderTopColor: colors.border.subtle3,
                transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
              })}
            >
              <View style={{ flex: 1, gap: spacing[2] }}>
                <Text variant="body16SemiBold" color={colors.text.primary}>
                  {r.brandName}
                </Text>
                <Text variant="body12Regular" color={colors.text.secondary}>
                  {r.rateText ? `Best today: ${r.storeName}` : 'No store lists a rate for this brand today'}
                </Text>
                {line ? (
                  <Text variant="body12SemiBold" color={r.change.kind === 'up' ? colors.feedback.success.text : colors.text.secondary}>
                    {line}
                  </Text>
                ) : null}
              </View>
              {r.rateText ? (
                <Text variant="heading24Bold" color={colors.cashback.text}>
                  {r.rateText}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export { rateChange };
