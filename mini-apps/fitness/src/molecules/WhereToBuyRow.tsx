/**
 * WhereToBuyRow — one store that sells a product (Figma component 75:6354,
 * spec §2.7, P0-02 / P1-01). Three states:
 *   - cashback:     logo, name, "Most cashback" on the first row, rate at the
 *                   SUPPLEMENT rate ("9% cashback", "1.5% on Food & Nutrition"),
 *                   "+ about ₹630 back (est.)" only when a price was typed,
 *                   Cobalt "Shop & Earn".
 *   - rate-unknown: "Rate varies by product" + "See rates"; keeps Shop & Earn.
 *   - no-cashback:  greyed, "0% on this brand" / "No cashback right now", no button.
 */
import React from 'react';
import { View, Image, Pressable } from 'react-native';
import { Text, Button, RemoteImage, ProgressBar } from '../atoms';
import { colors, spacing, radius, borderWidth, mediaSize, opacity } from '../tokens';
import { formatINR } from '../lib/money';

export type WhereToBuyStatus = 'cashback' | 'no-cashback' | 'rate-unknown';

/** Logo tile (Figma 56 × 40 inside the row). */
const LOGO_W = 64;
const LOGO_H = mediaSize[40];

export interface WhereToBuyRowProps {
  storeName: string;
  logo?: string;
  status: WhereToBuyStatus;
  /** "9%" / "1.5% on Food & Nutrition". */
  rateLabel?: string;
  /** Struck previous rate ("7%") when the store raised its rate. */
  boostedFrom?: string;
  /** Rupees back at the typed price; only when a price was typed. */
  estimate?: number | null;
  mostCashback?: boolean;
  /** This row's rate as a share (0-1) of the best rate: draws a bar on a shared scale. */
  rateShare?: number;
  note?: string;
  onShopAndEarn?: () => void;
  onSeeRates?: () => void;
}

export function WhereToBuyRow(props: WhereToBuyRowProps) {
  const { storeName, logo, status, rateLabel, boostedFrom, estimate, mostCashback, rateShare, note, onShopAndEarn, onSeeRates } =
    props;
  const greyed = status === 'no-cashback';
  const rateText =
    status === 'cashback'
      ? `${rateLabel}${rateLabel && !rateLabel.includes(' on ') ? ' cashback' : ''}`
      : status === 'rate-unknown'
        ? 'Rate varies by product'
        : '0% on this brand';
  const a11y = [
    storeName,
    rateText,
    estimate ? `about ${formatINR(estimate)} back` : '',
    status === 'no-cashback' ? 'No cashback right now' : 'Shop & Earn',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View
      accessibilityLabel={a11y}
      style={{
        paddingVertical: spacing[12],
        gap: spacing[8],
        opacity: greyed ? opacity[50] : 1,
        // The winner stands out with a soft peach fill on the "Most cashback" row.
        ...(mostCashback
          ? {
              backgroundColor: colors.cashback.subtle,
              borderRadius: radius.lg,
              paddingHorizontal: spacing[8],
            }
          : null),
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12] }}>
        <View
          style={{
            width: LOGO_W,
            height: LOGO_H + spacing[8],
            borderRadius: radius.lg,
            borderWidth: borderWidth.thin,
            borderColor: colors.border.subtle3,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surface.default,
          }}
        >
          {logo ? (
            <RemoteImage source={{ uri: logo }} style={{ width: LOGO_W - spacing[8], height: LOGO_H }} resizeMode="contain" />
          ) : (
            <Text variant="body16SemiBold" color={colors.text.secondary}>
              {storeName.charAt(0)}
            </Text>
          )}
        </View>
        <View style={{ flex: 1, gap: spacing[2] }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing[6] }}>
            <Text variant="body16SemiBold" color={colors.text.primary}>
              {storeName}
            </Text>
            {mostCashback ? (
              <View
                style={{
                  paddingHorizontal: spacing[6],
                  paddingVertical: spacing[2],
                  borderRadius: radius.full,
                  backgroundColor: colors.cashback.default,
                }}
              >
                <Text variant="caption10SemiBold" color={colors.cashback.onColor}>
                  Most cashback
                </Text>
              </View>
            ) : null}
          </View>
          <Text
            variant="body14SemiBold"
            color={status === 'cashback' ? colors.cashback.text : colors.text.secondary}
          >
            {rateText}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12] }}>
        <View style={{ flex: 1, gap: spacing[2] }}>
          {status === 'cashback' && rateShare !== undefined ? (
            <View style={{ paddingVertical: spacing[2] }}>
              <ProgressBar value={rateShare} accessibilityLabel={`${Math.round(rateShare * 100)}% of the best rate`} />
            </View>
          ) : null}
          {status === 'cashback' && estimate ? (
            <Text variant="body14SemiBold" color={colors.text.primary}>
              + about {formatINR(estimate)} back (est.)
            </Text>
          ) : null}
          {boostedFrom ? (
            <Text variant="body12Regular" color={colors.text.secondary}>
              Up from {boostedFrom}
            </Text>
          ) : null}
          {note ? (
            <Text variant="body12Regular" color={colors.text.secondary}>
              {note}
            </Text>
          ) : null}
          {status === 'no-cashback' && !note ? (
            <Text variant="body12Regular" color={colors.text.secondary}>
              No cashback right now
            </Text>
          ) : null}
          {status === 'rate-unknown' && onSeeRates ? (
            <Pressable accessibilityRole="link" onPress={onSeeRates} hitSlop={spacing[12]}>
              <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
                See rates
              </Text>
            </Pressable>
          ) : null}
        </View>
        {status !== 'no-cashback' && onShopAndEarn ? (
          <Button
            label="Shop & Earn"
            variant="solid"
            tone="accent"
            size={36}
            onPress={onShopAndEarn}
            accessibilityLabel={`Shop & Earn on ${storeName}`}
          />
        ) : null}
      </View>
    </View>
  );
}
