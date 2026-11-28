/**
 * ProductCard — a catalogue product (Figma ProductCard, home/default 39:2,
 * spec §2.5). Two layouts:
 *   - 'rail': 148 wide tile with image, brand, name · pack, facts and the
 *     cashback pill (Home "Popular protein").
 *   - 'row':  64 image left, text middle, "Up to / 7% / cashback" right
 *     (Home "Creatine" list card).
 *
 * No price row: the app has no prices (decision 6). The cashback line shows
 * only when a live supplement rate is known (`topRate`); while rates load
 * the slot shimmers; when they fail it is simply absent.
 */
import React from 'react';
import { View, Pressable, Image } from 'react-native';
import { Text, Icon, SkeletonBlock } from '../atoms';
import { colors, spacing, radius, borderWidth, iconSize, mediaSize, motion } from '../tokens';
import type { Product } from '../data/catalog/types';
import { productImage } from '../assets/images/catalog';
import {
  packLabel,
  productFacts,
  productTag,
  rateText,
  upToCashbackText,
  type TopRate,
} from '../lib/catalogRates';

/** Rail card width (Figma component spec, 2.3 cards visible at 360). */
export const PRODUCT_CARD_RAIL_W = 148;
const RAIL_IMAGE_H = 132;
const ROW_IMAGE = mediaSize[64];

export interface ProductCardProps {
  product: Product;
  brandName: string;
  /** Best live supplement rate; null = unknown (no cashback line). */
  topRate: TopRate | null;
  /** Rates still loading: the cashback slot shimmers. */
  rateLoading?: boolean;
  /** 'rail' = 148 wide (horizontal rails); 'grid' = fills its column. */
  layout: 'rail' | 'grid' | 'row';
  /** ₹ per gram at the price the user typed, if any ("₹3.91"). */
  perGramText?: string;
  /** The list shows one shared rate in its header: leave it off the card. */
  hideRate?: boolean;
  onPress: () => void;
}

function a11yLabel(p: ProductCardProps): string {
  const parts = [p.brandName, `${p.product.name}, ${packLabel(p.product.packGrams)}`, productFacts(p.product)];
  if (p.topRate && !p.hideRate) parts.push(upToCashbackText(p.topRate));
  return parts.join('. ');
}

export function ProductCard(props: ProductCardProps) {
  return props.layout === 'row' ? <RowCard {...props} /> : <RailCard {...props} />;
}

function RailCard(props: ProductCardProps) {
  const { product, brandName, topRate, rateLoading, onPress, layout, perGramText, hideRate } = props;
  const tag = productTag(product);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel(props)}
      onPress={onPress}
      style={({ pressed }) => ({
        width: layout === 'grid' ? '100%' : PRODUCT_CARD_RAIL_W,
        // Equal heights in a row: stretch to the tallest card; the cashback
        // slot sits at the bottom (design review #7).
        alignSelf: 'stretch',
        flexGrow: layout === 'grid' ? 1 : 0,
        padding: spacing[12],
        gap: spacing[8],
        borderRadius: radius.lg,
        borderWidth: borderWidth.thin,
        borderColor: colors.border.default,
        backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <View
        style={{
          height: RAIL_IMAGE_H,
          borderRadius: radius.lg,
          backgroundColor: colors.background.emphasis,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image source={productImage(product)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        {tag ? (
          <View
            style={{
              position: 'absolute',
              top: spacing[8],
              left: spacing[8],
              paddingHorizontal: spacing[8],
              paddingVertical: spacing[2],
              borderRadius: radius.xs,
              backgroundColor: colors.surface.default,
            }}
          >
            <Text variant="caption10SemiBold" color={colors.feedback.success.text}>
              {tag}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ gap: spacing[2] }}>
        <Text variant="body12Regular" color={colors.text.secondary}>
          {brandName}
        </Text>
        <Text variant="body14SemiBold" color={colors.text.primary}>
          {product.name} · {packLabel(product.packGrams)}
        </Text>
        <Text variant="body12Regular" color={colors.text.secondary}>
          {productFacts(product)}
        </Text>
      </View>

      {perGramText ? (
        <Text variant="body16SemiBold" color={colors.text.primary}>
          {perGramText}
          <Text variant="body12Regular" color={colors.text.secondary}>
            {' '}/g protein
          </Text>
        </Text>
      ) : null}

      {hideRate ? null : rateLoading ? (
        <SkeletonBlock width="100%" height={spacing[40]} radius={radius.sm} style={{ marginTop: 'auto' }} />
      ) : topRate ? (
        <View
          style={{
            marginTop: 'auto',
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing[4],
            paddingHorizontal: spacing[8],
            paddingVertical: spacing[4],
            borderRadius: radius.sm,
            // One cashback pill everywhere: peach fill + Saffron 700 text.
            backgroundColor: colors.cashback.subtle,
          }}
        >
          <Icon name="desc-cashback" size={iconSize[16]} color={colors.cashback.text} />
          <Text variant="body12SemiBold" color={colors.cashback.text} style={{ flexShrink: 1 }}>
            {upToCashbackText(topRate)}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function RowCard(props: ProductCardProps) {
  const { product, brandName, topRate, rateLoading, onPress, hideRate } = props;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel(props)}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[12],
        paddingVertical: spacing[12],
        backgroundColor: pressed ? colors.action.tertiary.hover : 'transparent',
      })}
    >
      <View
        style={{
          width: ROW_IMAGE,
          height: ROW_IMAGE,
          borderRadius: radius.lg,
          backgroundColor: colors.background.emphasis,
          overflow: 'hidden',
        }}
      >
        <Image source={productImage(product)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      </View>

      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text variant="body12Regular" color={colors.text.secondary}>
          {brandName}
        </Text>
        <Text variant="body14SemiBold" color={colors.text.primary}>
          {product.name} · {packLabel(product.packGrams)}
        </Text>
        <Text variant="body12Regular" color={colors.text.secondary}>
          {productFacts(product)}
        </Text>
      </View>

      {hideRate ? (
        <Icon name="chevron-right" size={iconSize[20]} color={colors.icon.features} />
      ) : rateLoading ? (
        <SkeletonBlock width={spacing[40]} height={spacing[48]} />
      ) : topRate ? (
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="body12Regular" color={colors.text.secondary}>
            Up to
          </Text>
          <Text variant="heading20Bold" color={colors.cashback.text}>
            {rateText(topRate)}
          </Text>
          <Text variant="body12Regular" color={colors.text.secondary}>
            cashback
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
