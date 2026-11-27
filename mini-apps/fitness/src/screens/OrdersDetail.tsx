/**
 * OrdersDetail — one order's cashback status (Figma 3834:51156 + states).
 *
 * Live data only (PM review P0-04): the order comes from `/users/orders/:id`.
 * No id, a failed load or an empty response shows ScreenState; nothing is
 * ever filled with sample dates, amounts or logos. A store without a logo
 * gets a neutral tile. "Need help" opens Get Help: this order is already
 * tracked, so it must not start a new missing-cashback claim.
 */
import React from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Button, SkeletonBlock } from '../atoms';
import { Header, Masthead, Timeline, ScreenState } from '../organisms';
import { ListRow } from '../molecules';
import { useOrderDetail } from '../query/useOrderDetail';
import { colors, spacing, sizing, radius } from '../tokens';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'OrdersDetail'>;
type Rt = RouteProp<RootStackParamList, 'OrdersDetail'>;

// Help-card Button width — Figma component spec (124), not on the scale.
const HELP_BTN_W = 124;

const HELP_HEADING = 'Note';
const HELP_BODY =
  "Cashback confirms after the store's return period. Cancelled or returned orders don't earn cashback.";
const HELP_BUTTON_LABEL = 'Need Help';

export function OrdersDetail() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const orderId = route.params?.id;

  const { data, isLoading, isError, refetch, isFetching } = useOrderDetail(orderId);

  // First load (have an id, nothing cached yet).
  const showLoading = !!orderId && isLoading && !data;
  // No id, a failed load, or an empty response: never render sample values.
  const showError = !showLoading && !data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header
          leading="back"
          title="Order Details"
          onLeadingPress={() => navigation.goBack()}
        />

        {showLoading ? (
          <View
            accessibilityLabel="Loading order details"
            accessibilityState={{ busy: true }}
            style={{ padding: spacing[16], gap: spacing[16] }}
          >
            <SkeletonBlock width="100%" height={spacing[128] + spacing[64]} radius={radius.lg} />
            <SkeletonBlock width="100%" height={spacing[96]} radius={radius.lg} />
            <SkeletonBlock width="100%" height={spacing[128]} radius={radius.lg} />
          </View>
        ) : showError || !data ? (
          <ScreenState
            title="Couldn’t load this order"
            body={
              orderId
                ? isError
                  ? 'Check your connection and try again.'
                  : 'This order isn’t available right now. Try again in a while.'
                : 'Go back to your orders and open it again.'
            }
            actionLabel={orderId ? (isFetching ? 'Retrying…' : 'Try again') : 'Back to orders'}
            onAction={() => (orderId ? refetch() : navigation.goBack())}
          />
        ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: sizing.bottomNavHeight }}
        >
          {/* 2. Masthead */}
          <Masthead
            variant="cashback-status"
            amount={data.amount}
            brandLogo={data.brandLogoUri ? { uri: data.brandLogoUri } : undefined}
            tone={data.tone}
            statusLabel={data.statusLabel}
            expectedText={data.expectedText}
          />

          {/* content column */}
          <View style={{ paddingTop: spacing[16], gap: spacing[24] }}>
            {/* 3. Order-summary list — flat (no card in Figma), px 16, gap 8,
                horizontal divider (#eee) between rows. Labels are SemiBold
                (no colon), values Regular-right — both via ListRow. */}
            <View style={{ paddingHorizontal: spacing[16], gap: spacing[8] }}>
              <ListRow type="caption-value" label="Order Amount" value={data.orderAmount} />
              <View style={{ height: 1, backgroundColor: colors.border.subtle3 }} />
              <ListRow type="caption-value" label="Order ID" value={data.orderId} />
              <View style={{ height: 1, backgroundColor: colors.border.subtle3 }} />
              <ListRow type="caption-value" label="Transaction Date" value={data.transactionDate} />
            </View>

            {/* 4. "Note" help card (identical across all states) */}
            <View
              style={{
                backgroundColor: colors.background.muted,
                padding: spacing[16],
                gap: spacing[16],
                alignItems: 'flex-start',
              }}
            >
              <View style={{ gap: spacing[8] }}>
                <Text variant="body16SemiBold" color={colors.text.primary}>
                  {HELP_HEADING}
                </Text>
                <Text variant="body14Regular" color={colors.text.primary}>
                  {HELP_BODY}
                </Text>
              </View>
              <Button
                label={HELP_BUTTON_LABEL}
                variant="solid"
                tone="second"
                size={36}
                icon="trailing"
                iconName="headset-outline"
                onPress={() => navigation.navigate('GetHelp', { orderId: data.orderId !== '—' ? data.orderId : undefined })}
                style={{ width: HELP_BTN_W }}
              />
            </View>

            {/* 5. Timeline section */}
            <View style={{ gap: spacing[4] }}>
              <Text
                variant="body16SemiBold"
                color={colors.text.primary}
                style={{ paddingHorizontal: spacing[16] }}
              >
                Your Cashback Journey
              </Text>
              <Timeline steps={data.steps} />
            </View>
          </View>
        </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
