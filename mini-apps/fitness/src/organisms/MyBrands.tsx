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
  /** Days until the user's own refill date; null when they set no cycle. */
  refillDays?: number | null;
}

export interface BrandSuggestion {
  brandId: string;
  brandName: string;
}

export interface MyBrandsProps {
  rows: MyBrandRow[];
  onPressBrand: (brandId: string) => void;
  /** First session: brands with a live rate the user can watch in one tap. */
  suggestions?: BrandSuggestion[];
  onWatch?: (brandId: string) => void;
}

function refillLine(days: number | null | undefined): string | null {
  if (days === null || days === undefined) return null;
  if (days <= 0) return 'Time to restock, by your own refill cycle';
  return `Your refill is due in about ${days} ${days === 1 ? 'day' : 'days'}`;
}

function changeLine(c: RateChange): string | null {
  if (c.kind === 'up') return `Up from ${parseFloat(c.from.toFixed(2))}% since you last looked`;
  if (c.kind === 'down') return `Down from ${parseFloat(c.from.toFixed(2))}% since you last looked`;
  return null;
}

export function MyBrands({ rows, onPressBrand, suggestions = [], onWatch }: MyBrandsProps) {
  if (rows.length === 0) {
    if (suggestions.length === 0 || !onWatch) return null;
    return (
      <View style={{ marginHorizontal: spacing[16], gap: spacing[8] }}>
        <View style={{ gap: spacing[2] }}>
          <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
            Pick the brands you buy
          </Text>
          <Text variant="body12Regular" color={colors.text.secondary}>
            We show the best store for each today, and tell you when its rate moves. Kept on your phone.
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
          {suggestions.map((s) => (
            <Pressable
              key={s.brandId}
              accessibilityRole="button"
              accessibilityLabel={`Watch ${s.brandName}`}
              onPress={() => onWatch(s.brandId)}
              style={({ pressed }) => ({
                minHeight: layout.hitTarget,
                paddingHorizontal: spacing[16],
                justifyContent: 'center',
                borderRadius: radius.full,
                borderWidth: borderWidth.thin,
                borderColor: colors.border.default,
                backgroundColor: colors.surface.default,
                transform: [{ scale: pressed ? motion.pressScale : 1 }],
              })}
            >
              <Text variant="body14SemiBold" color={colors.text.primary}>
                + {s.brandName}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }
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
          const refill = refillLine(r.refillDays);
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
                {refill ? (
                  <Text variant="body12SemiBold" color={colors.cashback.text}>
                    {refill}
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
