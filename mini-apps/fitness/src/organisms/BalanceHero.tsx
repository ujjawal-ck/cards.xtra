/**
 * BalanceHero — Wallet's top card: the exact amount you can withdraw now, in
 * large type on a dark surface, a "Confirmed" pill, and (only when below the
 * withdrawal minimum) a progress bar of confirmed money toward it. Cashback
 * and Rewards totals sit below as tappable stats that open their breakup
 * sheets. No animation on the figure: it is always the exact, real amount;
 * only the progress bar grows.
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Text, ProgressBar, SkeletonBlock } from '../atoms';
import { colors, spacing, radius, borderWidth, layout, motion } from '../tokens';
import { formatINR } from '../lib/money';

export interface BalanceHeroProps {
  loading?: boolean;
  /** Withdrawable now ("₹187.50"), or "—" when it can't be read. */
  withdrawable: string;
  /** Confirmed money as a number, for the progress bar. */
  confirmed: number;
  /** Withdrawal minimum in rupees. */
  minimum: number;
  /** Only draw progress when the figure is known and below the minimum. */
  showProgress: boolean;
  cashbackValue?: string;
  rewardsValue?: string;
  onCashbackPress: () => void;
  onRewardsPress: () => void;
}

function Stat({ label, value, onPress }: { label: string; value?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value ?? ''}, see breakup`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: layout.hitTarget,
        padding: spacing[12],
        gap: spacing[2],
        borderRadius: radius.lg,
        borderWidth: borderWidth.thin,
        borderColor: colors.text.inverseMuted,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <Text variant="body12Regular" color={colors.text.inverseMuted}>
        {label}
      </Text>
      <Text variant="body16SemiBold" color={colors.text.inverse}>
        {value ?? '—'}
      </Text>
    </Pressable>
  );
}

export function BalanceHero(props: BalanceHeroProps) {
  const { loading, withdrawable, confirmed, minimum, showProgress, cashbackValue, rewardsValue } = props;
  const toGo = Math.max(0, minimum - confirmed);
  return (
    <View style={{ marginHorizontal: spacing[16], padding: spacing[16], gap: spacing[16], borderRadius: radius['2xl'], backgroundColor: colors.surface.dark }}>
      <View style={{ gap: spacing[4] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="body14Regular" color={colors.text.inverseMuted}>
            Withdrawable now
          </Text>
          <View
            style={{
              paddingHorizontal: spacing[8],
              paddingVertical: spacing[2],
              borderRadius: radius.full,
              borderWidth: borderWidth.thin,
              borderColor: colors.text.inverseMuted,
            }}
          >
            <Text variant="caption10SemiBold" color={colors.text.inverse}>
              Confirmed only
            </Text>
          </View>
        </View>
        {loading ? (
          <SkeletonBlock width={spacing[128]} height={spacing[48]} />
        ) : (
          <Text variant="display40ExtraBold" color={colors.text.inverse} accessibilityLabel={`${withdrawable} withdrawable now`}>
            {withdrawable}
          </Text>
        )}
      </View>

      {showProgress && !loading ? (
        <View style={{ gap: spacing[6] }}>
          <ProgressBar value={confirmed / minimum} accessibilityLabel={`${formatINR(confirmed)} of ${formatINR(minimum)} minimum withdrawal`} />
          <Text variant="body12Regular" color={colors.text.inverseMuted}>
            {confirmed <= 0
              ? `You can withdraw once ${formatINR(minimum)} is confirmed.`
              : `${formatINR(toGo)} more to withdraw. Only confirmed money counts.`}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: spacing[12] }}>
        <Stat label="Cashback" value={cashbackValue} onPress={props.onCashbackPress} />
        <Stat label="Rewards" value={rewardsValue} onPress={props.onRewardsPress} />
      </View>
    </View>
  );
}
