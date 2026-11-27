/**
 * WithdrawalsScreen — "Withdrawals" (Figma 79:4390 / 79:4495 / 79:4735,
 * spec §3.7, P0-09). Shows what the app knows today:
 *   - a payout in progress (from `payment/payment`), with "usually within
 *     72 hours";
 *   - a request the app couldn't confirm ("Checking"), with the warning not
 *     to withdraw again; after 24 hours with nothing from the server it reads
 *     "Not sent · Your confirmed balance is unchanged";
 *   - otherwise "No withdrawals yet".
 * Past withdrawals need CashKaro's payment-history route, which the BFF
 * doesn't allow yet (spec §5.2), so no past rows are shown.
 */
import React from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, SkeletonBlock } from '../atoms';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, elevation, mediaSize } from '../tokens';
import { formatINR } from '../lib/money';
import { clockTime } from '../lib/clockTime';
import { formatDate } from '../lib/formatDate';
import { useWithdrawalStatus } from '../query/useWithdrawalStatus';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function StatusPill({ label, tone }: { label: string; tone: 'warning' | 'info' }) {
  const t = colors.feedback[tone];
  return (
    <View style={{ paddingHorizontal: spacing[8], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: t.subtle }}>
      <Text variant="body12SemiBold" color={t.text}>
        {label}
      </Text>
    </View>
  );
}

function Row({
  amount,
  pill,
  lines,
}: {
  amount: string;
  pill: React.ReactNode;
  lines: string[];
}) {
  return (
    <View
      style={{
        minHeight: mediaSize[64],
        padding: spacing[16],
        gap: spacing[6],
        borderRadius: radius.xl,
        backgroundColor: colors.surface.default,
        ...elevation.light.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[8] }}>
        <Text variant="body16Bold" color={colors.text.primary}>
          {amount}
        </Text>
        {pill}
      </View>
      {lines.map((l) => (
        <Text key={l} variant="body12Regular" color={colors.text.secondary}>
          {l}
        </Text>
      ))}
    </View>
  );
}

export function WithdrawalsScreen() {
  const navigation = useNavigation<Nav>();
  const { status, refetch } = useWithdrawalStatus();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header leading="back" title="Withdrawals" onLeadingPress={() => navigation.goBack()} />
        {status.kind === 'none' ? (
          <ScreenState
            title="No withdrawals yet"
            body="Withdraw from ₹250 confirmed. Every request and its status shows here."
            actionLabel="Go to Earnings"
            onAction={() => navigation.navigate('MainTabs', { screen: 'Earnings' })}
          />
        ) : (
          <ScrollView
            contentContainerStyle={{ padding: spacing[16], gap: spacing[12] }}
            refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
          >
            <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
              In progress
            </Text>
            {status.kind === 'loading' ? (
              <SkeletonBlock width="100%" height={mediaSize[64] + spacing[16]} radius={radius.xl} />
            ) : status.kind === 'inProgress' ? (
              <Row
                amount={formatINR(status.amount)}
                pill={<StatusPill label="Processing" tone="info" />}
                lines={['Usually within 72 hours of your request.', 'You can withdraw again once this one is paid.']}
              />
            ) : status.checking.expired ? (
              <Row
                amount={formatINR(status.checking.record.amount)}
                pill={<StatusPill label="Not sent" tone="warning" />}
                lines={[
                  `${status.checking.record.method}${status.checking.record.destination ? ` · ${status.checking.record.destination}` : ''}`,
                  `Tried on ${formatDate(status.checking.record.at)}, ${clockTime(status.checking.record.at)}`,
                  'Not sent · Your confirmed balance is unchanged.',
                ]}
              />
            ) : (
              <Row
                amount={formatINR(status.checking.record.amount)}
                pill={<StatusPill label="Checking" tone="warning" />}
                lines={[
                  `${status.checking.record.method}${status.checking.record.destination ? ` · ${status.checking.record.destination}` : ''}`,
                  `Tried on ${formatDate(status.checking.record.at)}, ${clockTime(status.checking.record.at)}`,
                  'We couldn’t confirm this request. It may have gone through. Don’t withdraw again until it updates.',
                ]}
              />
            )}
            <Text variant="body12Regular" color={colors.text.secondary}>
              Past withdrawals will show here once CashKaro’s payment history is connected.
            </Text>
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
