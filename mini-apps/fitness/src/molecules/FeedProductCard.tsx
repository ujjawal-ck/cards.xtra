/**
 * FeedProductCard — one product from the product feed: brand, name, pack,
 * price with the struck MRP, what cashback it earns (from the live store
 * payload) and the price after it. No image on the list (the feed carries
 * images on the detail call only), so a brand monogram tile holds the place.
 * Every figure is real and carries its source; nothing is invented.
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../atoms';
import { colors, spacing, radius, borderWidth, motion, layout, mediaSize } from '../tokens';
import { formatINR } from '../lib/money';
import type { ProductRow } from '../api/products';
import { priceAfterCashback, type ProductCashback } from '../lib/productCashback';
import { priceAge } from '../lib/priceAge';

export interface FeedProductCardProps {
  product: ProductRow;
  cashback: ProductCashback;
  onPress: () => void;
}

export function FeedProductCard({ product: p, cashback, onPress }: FeedProductCardProps) {
  const after = priceAfterCashback(p.price, cashback);
  const age = priceAge(p.scrapedAt);
  const facts = [p.netQuantity.raw, p.rating ? `★ ${p.rating}${p.ratingCount ? ` (${p.ratingCount})` : ''}` : null]
    .filter(Boolean)
    .join(' · ');
  const label = [
    p.brand,
    p.name,
    p.price !== null ? formatINR(p.price) : 'Price not available',
    cashback.status === 'cashback' ? `${cashback.rateText} cashback at ${cashback.store.name}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: layout.hitTarget,
        flexDirection: 'row',
        gap: spacing[12],
        padding: spacing[12],
        borderRadius: radius.xl,
        borderWidth: borderWidth.thin,
        borderColor: colors.border.subtle3,
        backgroundColor: colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <View
        style={{
          width: mediaSize[64],
          height: mediaSize[64],
          borderRadius: radius.lg,
          backgroundColor: colors.background.emphasis,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text variant="heading24Bold" color={colors.action.tertiary.text}>
          {(p.brand || p.name).charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text variant="body12Regular" color={colors.text.secondary}>
          {p.brand || p.partner}
        </Text>
        <Text variant="body14SemiBold" color={colors.text.primary} numberOfLines={2}>
          {p.name}
        </Text>
        {facts ? (
          <Text variant="body12Regular" color={colors.text.secondary}>
            {facts}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: spacing[6], paddingTop: spacing[4] }}>
          <Text variant="body16Bold" color={colors.text.primary}>
            {p.price !== null ? formatINR(p.price) : 'Price not available'}
          </Text>
          {p.mrp && p.price !== null && p.mrp > p.price ? (
            <Text variant="body12Regular" color={colors.text.secondary} style={{ textDecorationLine: 'line-through' }}>
              {formatINR(p.mrp)}
            </Text>
          ) : null}
        </View>
        {cashback.status === 'cashback' ? (
          <Text variant="body12SemiBold" color={colors.cashback.text}>
            {cashback.rateText} cashback at {cashback.store.name}
            {cashback.estimate !== null ? ` · about ${formatINR(cashback.estimate)} back (est.)` : ''}
            {after !== null ? ` · ${formatINR(after)} after` : ''}
          </Text>
        ) : cashback.status === 'rate-unknown' ? (
          <Text variant="body12Regular" color={colors.text.secondary}>
            Cashback applies at {cashback.store.name}; rate varies by product
          </Text>
        ) : (
          <Text variant="body12Regular" color={colors.text.secondary}>
            No cashback on this store today
          </Text>
        )}
        {age.stale ? (
          <Text variant="body12Regular" color={colors.text.secondary}>
            {age.label}. Check the store.
          </Text>
        ) : null}
        {!p.inStock ? (
          <Text variant="body12SemiBold" color={colors.text.secondary}>
            Out of stock
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
