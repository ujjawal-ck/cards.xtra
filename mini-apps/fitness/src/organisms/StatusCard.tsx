/**
 * StatusCard — Home's single status line for a signed-in user (lib/homeStatus
 * picks which). A dark card with one headline, one sentence, one action. Late
 * orders show a "Delayed" tag, money-ready shows Saffron (the only solid CTA
 * colour); everything else is calm. Hidden when there is nothing to say, so
 * Home never shows a hole or a filler.
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../atoms';
import { colors, spacing, radius, layout, motion, elevation } from '../tokens';
import type { HomeStatus } from '../lib/homeStatus';

export interface StatusCardProps {
  status: HomeStatus | null;
  onAction: (status: HomeStatus) => void;
}

const TAG: Partial<Record<HomeStatus['kind'], string>> = {
  delayed: 'Delayed',
  withdraw: 'Ready',
  tracked: 'Tracked',
  waiting: 'Watching',
};

export function StatusCard({ status, onAction }: StatusCardProps) {
  if (!status) return null;
  const primary = status.kind === 'withdraw';
  return (
    <View
      accessibilityRole="summary"
      style={{
        marginHorizontal: spacing[16],
        padding: spacing[16],
        gap: spacing[8],
        borderRadius: radius['2xl'],
        backgroundColor: colors.surface.dark,
        ...elevation.light.md,
      }}
    >
      {TAG[status.kind] ? (
        <Text variant="caption10SemiBold" color={colors.text.inverseMuted}>
          {TAG[status.kind]!.toUpperCase()}
        </Text>
      ) : null}
      <Text variant="heading20SemiBold" color={colors.text.inverse}>
        {status.title}
      </Text>
      <Text variant="body14Regular" color={colors.text.inverseMuted}>
        {status.body}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status.actionLabel}
        onPress={() => onAction(status)}
        style={({ pressed }) => ({
          marginTop: spacing[4],
          minHeight: layout.hitTarget,
          alignSelf: 'flex-start',
          paddingHorizontal: spacing[20],
          justifyContent: 'center',
          borderRadius: radius.lg,
          backgroundColor: primary ? colors.action.primary.default : 'transparent',
          borderWidth: primary ? 0 : 1,
          borderColor: colors.text.inverseMuted,
          transform: [{ scale: pressed ? motion.pressScale : 1 }],
        })}
      >
        <Text variant="body14SemiBold" color={primary ? colors.action.primary.text : colors.text.inverse}>
          {status.actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}
