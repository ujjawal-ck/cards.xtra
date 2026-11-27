/**
 * ScreenState — the one empty / error / no-results block for every screen.
 *
 * Figma section 27 pattern ("Connection lost" 4367:243565, "Something didn't
 * go as planned" 4367:243459, "No matching results" 4367:243584):
 *   illustration (optional) → Heading/18/SemiBold → Body/14/Regular secondary
 *   → optional accent button (44 tall).
 *
 * Replaces the ad-hoc one-line texts ("Couldn't load offers. Pull to retry.",
 * "No orders yet.", "Cashbacks being tracked show up here.") that each screen
 * styled differently and that offered no way forward.
 */
import React from 'react';
import { View, Image, StyleProp, ViewStyle } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import { Text, Button } from '../atoms';
import { colors, spacing } from '../tokens';
import { stateArt } from '../assets/images/states';

// Figma "Image/ScreenState" renders at 156 × 156.
const ILLUSTRATION = 156;

export type ScreenStateVariant = 'error' | 'offline' | 'empty' | 'no-results' | 'unavailable';

export interface ScreenStateProps {
  /** Custom art; otherwise the variant's art (spec §2.2 STATE). */
  image?: ImageSourcePropType;
  /** Picks the art. Inferred from the title when omitted. */
  variant?: ScreenStateVariant;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionLoading?: boolean;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Title-based default so every state gets art without each caller choosing. */
function inferVariant(title: string): ScreenStateVariant {
  if (/offline/i.test(title)) return 'offline';
  if (/couldn’t|couldn't|isn’t available|not found|went wrong|failed/i.test(title)) return 'error';
  if (/no matching/i.test(title)) return 'no-results';
  return 'empty';
}

const ART: Record<ScreenStateVariant, ImageSourcePropType> = {
  error: stateArt.error,
  unavailable: stateArt.error,
  offline: stateArt.connection,
  empty: stateArt.empty,
  'no-results': stateArt.empty,
};

export function ScreenState({
  image,
  variant,
  title,
  body,
  actionLabel,
  onAction,
  actionLoading,
  secondaryActionLabel,
  onSecondaryAction,
  style,
}: ScreenStateProps) {
  const art = image ?? ART[variant ?? inferVariant(title)];
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        {
          alignItems: 'center',
          paddingHorizontal: spacing[24],
          paddingVertical: spacing[48],
          gap: spacing[16],
        },
        style,
      ]}
    >
      <Image
        source={art}
        style={{ width: ILLUSTRATION, height: ILLUSTRATION }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <View style={{ alignItems: 'center', gap: spacing[8] }}>
        <Text variant="heading18SemiBold" color={colors.text.primary} align="center" accessibilityRole="header">
          {title}
        </Text>
        {body ? (
          <Text variant="body14Regular" color={colors.text.secondary} align="center">
            {body}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant="solid"
          tone="main"
          size={44}
          loading={actionLoading}
          onPress={onAction}
          // Centred under the copy (the Button atom defaults to flex-start).
          style={{ alignSelf: 'center' }}
        />
      ) : null}
      {secondaryActionLabel && onSecondaryAction ? (
        <Button
          label={secondaryActionLabel}
          variant="outline"
          tone="main"
          size={44}
          onPress={onSecondaryAction}
          style={{ alignSelf: 'center' }}
        />
      ) : null}
    </View>
  );
}
