/**
 * CheckTubCard — the brand's own pack check (Figma "Check your tub" block on
 * brand 53:1380 / product 50:1088). Illustration + "{brand} says to check
 * your pack like this:", numbered steps in a tinted box, "Open {brand}'s
 * check" (opens the brand's page in the browser; not a click-out), source
 * line. A brand with no published check says so (C10). Never "genuine".
 */
import React from 'react';
import { View, Image } from 'react-native';
import { Text, Button } from '../atoms';
import { colors, spacing, radius, mediaSize } from '../tokens';
import { catalogImages } from '../assets/images/catalog';
import type { Brand } from '../data/catalog/types';
import { formatDate } from '../lib/formatDate';
import { openUrl } from '../lib/openUrl';

/** The brand's own steps: numbered discs in a muted box (shared by the
 *  product page, brand page and Check your tub). */
export function VerifySteps({ steps }: { steps: string[] }) {
  return (
    <View style={{ gap: spacing[12], padding: spacing[16], borderRadius: radius.lg, backgroundColor: colors.background.muted }}>
      {steps.map((step, i) => (
        <View key={step} style={{ flexDirection: 'row', gap: spacing[12] }}>
          <View
            style={{
              width: spacing[24],
              height: spacing[24],
              borderRadius: radius.full,
              backgroundColor: colors.surface.default,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
              {i + 1}
            </Text>
          </View>
          <Text variant="body14Regular" color={colors.text.primary} style={{ flex: 1 }}>
            {step}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function CheckTubCard({ brand }: { brand: Brand }) {
  const has = brand.verifySteps.length > 0;
  return (
    <View style={{ gap: spacing[16] }}>
      <View style={{ flexDirection: 'row', gap: spacing[12], alignItems: 'center' }}>
        <Image
          source={catalogImages.toolCheckTub}
          style={{ width: mediaSize[64], height: mediaSize[64], borderRadius: radius.lg }}
          accessibilityIgnoresInvertColors
        />
        <View style={{ flex: 1, gap: spacing[2] }}>
          <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
            {has ? 'Check your tub' : 'No published check yet'}
          </Text>
          <Text variant="body14Regular" color={colors.text.secondary}>
            {has
              ? `${brand.name} says to check your pack like this:`
              : `${brand.name} doesn’t publish an authenticity check that we could find. Buy from the brand’s own store or an authorised seller.`}
          </Text>
        </View>
      </View>
      {has ? <VerifySteps steps={brand.verifySteps} /> : null}
      {has && brand.verifyUrl ? (
        <Button
          label={`Open ${brand.name}’s check`}
          variant="outline"
          tone="main"
          size={44}
          fullWidth
          onPress={() => openUrl(brand.verifyUrl)}
        />
      ) : null}
      <Text variant="body12Regular" color={colors.text.secondary}>
        {has
          ? `We don’t test products. Steps are from the brand’s own page, checked on ${formatDate(brand.checkedOn)}.`
          : 'We don’t test products.'}
      </Text>
    </View>
  );
}
