/**
 * EarningsScreen — Figma earnings/day-n-confirmed/landing (4878:48463).
 *
 * Pure composition of existing components. The Earnings tab in the
 * existing TabNavigator already wires this screen + provides the
 * FloatingBottomNav (the visual tab bar), so no <BottomNav> is
 * rendered inside the screen — see the "Navigation note" below.
 *
 * Layout (vertical column, screen bg colors.background.muted). This is a
 * TAB section, so there is NO Header / back arrow — the masthead leads:
 *   1. <Masthead variant='earnings' />                         — organism
 *   2. Rows group:
 *       - <AmountActionRow caption='Confirmed' value='₹1500.0'
 *                          buttonLabel='Withdraw' buttonVariant='solid' />
 *       - <AmountActionRow caption='Pending'   value='₹0'
 *                          buttonLabel='Know Why?' buttonVariant='outline' />
 *   3. List card (white, radius.xl, elevation.light.xs):
 *       Three <ListRow type='menu-option' …> stacked with <Divider />
 *       between, each with a 24-px leading icon + body14Medium title +
 *       chevron-right.
 *
 * Navigation note: src/navigation/TabNavigator.tsx provides the
 * Earnings tab and floats the BottomNav via its `tabBar` prop, so this
 * screen does NOT render its own BottomNav (avoids the double-tab-bar
 * the spec calls out). The spec'd 360×102 white-fade wrapper for the
 * tab bar isn't in the current FloatingBottomNav — left as a flag.
 */
import React, { useRef, useState, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useNavigation, useFocusEffect, useScrollToTop } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';

import { Divider, Text, ProgressBar } from '../atoms';
import { useAuth } from '../auth/AuthContext';
import { analytics, Events } from '../analytics';
import { ListRow, AmountActionRow, InlineMessage } from '../molecules';
import {
  Masthead,
  EarningsBreakupSheet,
  EarningStatusSheet,
  StaggeredEntrance,
  GuestPrompt,
  ScreenState,
} from '../organisms';
import type {
  EarningsBreakupSheetRef,
  EarningStatusSheetRef,
} from '../organisms';
import { colors, spacing, radius, elevation, layout } from '../tokens';
import { useEarnings } from '../query/useEarnings';
import { useOrders } from '../query/useOrders';
import { OnTheWay } from '../organisms/OnTheWay';
import { BalanceHero } from '../organisms/BalanceHero';
import { usePaymentInfo } from '../query/usePaymentInfo';
import { useWithdrawalStatus } from '../query/useWithdrawalStatus';
import { DEFAULT_MINIMUM_WITHDRAWAL } from '../lib/amountBucket';
import { formatINR } from '../lib/money';
import { dialog } from '../lib/dialog';
import { useIsOffline } from '../lib/network';
import { clockTime } from '../lib/clockTime';
import { relativeDay } from '../lib/formatDate';
import { loadClickOutLog, type ClickOutVisit } from '../lib/clickOutStore';
import { useWithdrawGate } from './withdraw/useWithdrawGate';
import { useFloatingNavClearance } from '../navigation/floatingNav';
import type { RootStackParamList, TabParamList } from '../navigation/types';

// Composite nav — Earnings sits inside the bottom-tab navigator,
// which itself is a screen of the root stack. To navigate to Withdraw
// (a root-stack route, NOT a tab) the screen needs both nav contexts
// stitched together via CompositeNavigationProp.
type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Earnings'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function EarningsScreen() {
  // Scroll padding that clears the floating tab bar (+ Android nav bar).
  const navClearance = useFloatingNavClearance();
  // Re-tapping this tab in the bottom nav scrolls back to the top.
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const navigation = useNavigation<Nav>();
  // Live earnings for the signed-in user. While the first fetch is in
  // flight every money figure shows a pulsing skeleton (via each
  // component's `loading` prop) rather than the masthead's ₹1,500
  // default, so the screen reads as loading instead of flashing a fake
  // value that then changes.
  const { data: earnings, isLoading, isError, refetch, fetchStatus, dataUpdatedAt, isRefetching } = useEarnings();
  const loading = isLoading && !earnings;
  const offline = useIsOffline();
  const payment = usePaymentInfo();
  const { status: withdrawal, refetch: refetchWithdrawal } = useWithdrawalStatus();
  const minimum = payment.data?.paymentThreshold || DEFAULT_MINIMUM_WITHDRAWAL;

  // Recent store visits (P1-05): the local click-out log, last 30 days.
  const [visits, setVisits] = useState<ClickOutVisit[]>([]);
  useFocusEffect(
    useCallback(() => {
      const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
      loadClickOutLog().then((log) => setVisits(log.filter((v) => v.at >= cutoff)));
    }, []),
  );


  // Bar-only reveal (product decision, 29 Nov): the balance shows its exact
  // amount at once. No count-up or slot roll, so the screen never shows a
  // figure that isn't real money; only the progress bar animates.

  // Pending orders for "On the way" (the list; each row loads its own expected line).
  const pendingOrders = useOrders({ status: 'pending' });

  // Breakup sheets — tapping the Cashback / Rewards stat card on the
  // masthead opens the matching sheet (Figma 2898:166495 / 2898:165012).
  const cashbackSheetRef = useRef<EarningsBreakupSheetRef>(null);
  const rewardsSheetRef = useRef<EarningsBreakupSheetRef>(null);

  // Pending-state sheet (Figma 2898:166477): Pending row "Know Why?" →
  // "Earning Status". The Withdraw-side sheets (₹0 "Cashback Not Confirmed",
  // payment-in-process) live in useWithdrawGate, shared with Profile.
  const earningStatusRef = useRef<EarningStatusSheetRef>(null);
  // Paid row's "View" opens the same Earning-Status sheet in its 'paid'
  // variant (Cashback Paid), rather than navigating to payment history.
  const paidStatusRef = useRef<EarningStatusSheetRef>(null);

  // Shared withdraw entry check (₹0 / payout already settling) — same gate
  // as Profile's "Withdraw Cashback" row.
  const { startWithdraw: handleWithdraw, gateSheets } = useWithdrawGate({
    onProceed: () => navigation.navigate('WithdrawStack'),
    onBrowseDeals: () => navigation.navigate('Home'),
  });

  // Partial data (P0-01): a confirmed amount is unknown → "—", Withdraw paused.
  const partial = !!earnings && earnings.hasData && !earnings.withdrawableKnown;
  // Below the minimum withdrawal (P1-06): progress bar + "How withdrawals work".
  // No money, no pending orders, no payout: one friendly card instead of four zero rows.
  const nothingYet =
    !!earnings &&
    !loading &&
    earnings.combinedNum === 0 &&
    /^₹0(\.0+)?$/.test(earnings.pendingTotal) &&
    /^₹0(\.0+)?$/.test(earnings.paidTotal) &&
    (pendingOrders.data?.length ?? 0) === 0 &&
    withdrawal.kind !== 'inProgress' &&
    withdrawal.kind !== 'checking';
  const belowMinimum = !!earnings && earnings.withdrawableKnown && earnings.combinedNum < minimum;

  const showHowWithdrawalsWork = () =>
    dialog.show({
      type: 'single',
      haptic: 'light',
      title: 'How withdrawals work',
      content: (
        <View style={{ gap: spacing[12] }}>
          {[
            ['Your order shows as pending', 'Shop through Shop & Earn. The order shows as pending within 72 hours.'],
            ['The store confirms it', 'Stores confirm cashback after their return period. Each order shows its expected date.'],
            [
              `Withdraw from ${formatINR(minimum)}`,
              `When confirmed cashback and rewards reach the minimum withdrawal of ${formatINR(minimum)}, tap Withdraw.`,
            ],
            ['Choose where it goes', 'Cashback goes to UPI or a gift card. Rewards can only go to a gift card. Usually paid within 72 hours.'],
          ].map(([title, body], i) => (
            <View key={title} style={{ flexDirection: 'row', gap: spacing[12] }}>
              <View
                style={{
                  width: spacing[24],
                  height: spacing[24],
                  borderRadius: radius.full,
                  backgroundColor: colors.background.emphasis,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
                  {i + 1}
                </Text>
              </View>
              <View style={{ flex: 1, gap: spacing[2] }}>
                <Text variant="body14SemiBold" color={colors.text.primary}>
                  {title}
                </Text>
                <Text variant="body12Regular" color={colors.text.secondary}>
                  {body}
                </Text>
              </View>
            </View>
          ))}
        </View>
      ),
      primaryLabel: 'Got it',
    });

  // Login is optional. Signed out, the money figures have no account behind
  // them, so the tab explains what logging in unlocks instead of showing ₹0s.
  const { status } = useAuth();
  if (status === 'unauthenticated') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
        <StatusBar style="dark" />
        <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: spacing[16],
              paddingHorizontal: spacing[16],
              paddingBottom: navClearance,
              gap: spacing[16],
            }}
          >
            <Text variant="heading20SemiBold" color={colors.text.primary} accessibilityRole="header">
              Earnings
            </Text>
            <GuestPrompt
              title="See every rupee you earn"
              body="Log in to see your cashback and withdraw it to UPI or a gift card. New here? The same OTP creates your CashKaro account."
              onLogin={() => {
                analytics.track(Events.LOGIN_PROMPT_TAP, { source: 'earnings' });
                navigation.navigate('Onboarding', { login: true });
              }}
            />
            <View
              style={[
                {
                  backgroundColor: colors.surface.default,
                  borderRadius: radius.xl,
                  paddingVertical: spacing[12],
                  paddingHorizontal: spacing[16],
                },
                elevation.light.xs,
              ]}
            >
              <ListRow
                type="menu-option"
                icon="chat-outline"
                title="Get help"
                onPress={() => navigation.navigate('GetHelp')}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Failed to load (offline / server error) with nothing cached: say so.
  // Falling through showed ₹0 everywhere, which reads as an empty balance.
  if (!earnings && (isError || fetchStatus === 'paused')) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
        <StatusBar style="dark" />
        <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: spacing[16],
              paddingHorizontal: spacing[16],
              paddingBottom: navClearance,
              gap: spacing[16],
            }}
          >
            <Text variant="heading20SemiBold" color={colors.text.primary} accessibilityRole="header">
              Earnings
            </Text>
            <ScreenState
              title={offline ? 'You’re offline' : 'Couldn’t load your earnings'}
              body={offline ? 'Connect to see your latest earnings.' : 'Check your connection and try again.'}
              actionLabel="Try again"
              onAction={() => refetch()}
            />
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        // colors.background.muted = slate-150 (#f5f7f9), the sunken
        // grey the spec asks for.
        backgroundColor: colors.background.muted,
      }}
    >
      <StatusBar style="dark" />

      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refetch();
                void payment.refetch();
                refetchWithdrawal();
              }}
              tintColor={colors.action.primary.default}
              colors={[colors.action.primary.default]}
            />
          }
          contentContainerStyle={{
            // Earnings is a TAB section, not a pushed screen — no Header /
            // back arrow. The blue earnings masthead leads; a small top gap
            // keeps it off the status bar.
            paddingTop: spacing[12],
            // Reserve enough room for the floating BottomNav (provided
            // by TabNavigator) so the list never hides beneath it.
            paddingBottom: navClearance,
          }}
        >
          {/* Staggered entrance — each section block fades + rises into place a
              beat after the previous, replaying on every tab focus. The
              section `gap` lives here (not contentContainerStyle) so it spaces
              the cascade's wrapper rows. */}
          <StaggeredEntrance replayOnFocus={false} style={{ gap: spacing[24] }}>
          {/* 1. Masthead — REUSED earnings variant (defaults match
              spec: ₹1,500 / Your All Time Earnings / Cashback ₹1500.0
              / Rewards ₹0.0). No screen-level horizontal padding here —
              the masthead carries its own paddingHorizontal:16, so the
              dark card sits at the same 16-px gutter as the rows + list
              below. Wrapping it in another paddingHorizontal:16 would
              double the inset and shift the card off-axis. */}
          <BalanceHero
            loading={loading}
            withdrawable={earnings?.combined ?? '—'}
            confirmed={earnings?.combinedNum ?? 0}
            minimum={minimum}
            showProgress={belowMinimum && minimum > 1}
            cashbackValue={earnings?.cashbackValue}
            rewardsValue={earnings?.rewardsValue}
            onCashbackPress={() => cashbackSheetRef.current?.present()}
            onRewardsPress={() => rewardsSheetRef.current?.present()}
          />

          {/* 2. Rows group */}
          <View
            style={{
              paddingHorizontal: spacing[16],
              gap: spacing[12],
            }}
          >
            {partial ? (
              <InlineMessage
                tone="warning"
                title="Some amounts didn’t load"
                message="We couldn’t load your rewards. Withdraw is paused until all amounts load, so we never show a wrong amount."
                primaryActionLabel="Try again"
                onPrimaryAction={() => refetch()}
              />
            ) : null}
            {withdrawal.kind === 'checking' && !withdrawal.checking.expired ? (
              <InlineMessage
                tone="warning"
                title="We’re checking a withdrawal"
                message={`We couldn’t confirm your ${formatINR(withdrawal.checking.record.amount)} withdrawal${
                  withdrawal.checking.record.destination ? ` to ${withdrawal.checking.record.destination}` : ''
                }. It may have gone through. Don’t withdraw again until this updates.`}
              />
            ) : null}
            <AmountActionRow
              iconName="desc-withdrawcash"
              caption="Confirmed"
              loading={loading}
              // Withdrawable = confirmed cashback + confirmed rewards (P0-01).
              // "—" when either can't be read; never ₹0 for unknown.
              value={earnings?.combined ?? '—'}
              note={partial ? 'Rewards didn’t load' : earnings?.confirmedSplit}
              buttonLabel={belowMinimum ? 'How withdrawals work' : 'Withdraw'}
              buttonVariant={belowMinimum ? 'outline' : 'solid'}
              buttonTone="main"
              buttonDisabled={partial}
              buttonAccessibilityLabel={
                belowMinimum ? 'How withdrawals work' : `Withdraw ${earnings?.combined ?? ''}`
              }
              onButtonPress={belowMinimum ? showHowWithdrawalsWork : handleWithdraw}
              footer={
                belowMinimum && earnings && minimum <= 1 ? (
                  // An empty bar or "₹1 to go" says nothing. With no confirmed
                  // money yet (or a token ₹1 minimum from the API) say what
                  // actually unlocks a withdrawal instead.
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    {minimum <= 1
                      ? 'You can withdraw as soon as any cashback is confirmed.'
                      : `You can withdraw once ${formatINR(minimum)} is confirmed.`}
                  </Text>
                  // (Progress toward the minimum lives in the balance hero above.)
                ) : undefined
              }
            />
            {nothingYet ? (
              <View style={{ padding: spacing[16], gap: spacing[8], borderRadius: radius.xl, backgroundColor: colors.surface.default }}>
                <Text variant="heading18SemiBold" color={colors.text.primary}>
                  Nothing tracked yet
                </Text>
                <Text variant="body14Regular" color={colors.text.secondary}>
                  When you shop through GainKaro, your order shows here as tracked within minutes to a few hours. Cashback becomes withdrawable only after the store confirms it.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigation.navigate('Home')}
                  style={{ minHeight: layout.hitTarget, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: spacing[20], borderRadius: radius.lg, backgroundColor: colors.action.primary.default }}
                >
                  <Text variant="body14SemiBold" color={colors.action.primary.text}>
                    Find a brand
                  </Text>
                </Pressable>
              </View>
            ) : null}
            <View style={nothingYet ? { display: 'none' } : undefined}>
            <AmountActionRow
              iconName="desc-pendingcash"
              caption="Pending"
              loading={loading}
              value={earnings?.pendingTotal ?? '—'}
              buttonLabel="Why pending?"
              buttonAccessibilityLabel={`Why is ${earnings?.pendingTotal ?? ''} pending?`}
              buttonVariant="outline"
              buttonTone="main"
              // Text matches the outline stroke (saffron-400) rather than
              // the darker saffron-700 default — a single-tone CTA.
              // Explains why the pending amount can't be withdrawn yet.
              onButtonPress={() => earningStatusRef.current?.present()}
            />
            </View>
            <OnTheWay
              orders={pendingOrders.data ?? []}
              onPressOrder={(id) => navigation.navigate('OrdersDetail', { id })}
              onSeeAll={() => navigation.navigate('OrdersList')}
            />
            <View style={nothingYet ? { display: 'none' } : undefined}>
            <AmountActionRow
              iconName="desc-paid"
              caption="Paid"
              loading={loading}
              // Already paid out to the user — live from the earnings API
              // (paid_cashback, mapped in earningsMapper).
              value={earnings?.paidTotal ?? '—'}
              buttonLabel="View"
              buttonAccessibilityLabel={`View paid earnings, ${earnings?.paidTotal ?? ''}`}
              buttonVariant="outline"
              buttonTone="main"
              // Text matches the outline stroke (saffron-400) rather than
              // the darker saffron-700 default — a single-tone CTA.
              // Explains the paid amount in a sheet (Cashback Paid).
              onButtonPress={() => paidStatusRef.current?.present()}
            />
            </View>
            <View style={nothingYet ? { display: 'none' } : undefined}>
            <AmountActionRow
              iconName="desc-timeline"
              caption={
                withdrawal.kind === 'inProgress'
                  ? 'Withdrawal in progress'
                  : withdrawal.kind === 'checking'
                    ? 'Withdrawal · Checking'
                    : 'Withdrawals'
              }
              loading={withdrawal.kind === 'loading'}
              value={
                withdrawal.kind === 'inProgress'
                  ? formatINR(withdrawal.amount)
                  : withdrawal.kind === 'checking'
                    ? formatINR(withdrawal.checking.record.amount)
                    : 'None in progress'
              }
              buttonLabel={withdrawal.kind === 'inProgress' || withdrawal.kind === 'checking' ? 'Track' : 'History'}
              buttonVariant="outline"
              buttonTone="main"
              onButtonPress={() => navigation.navigate('Withdrawals')}
            />
            </View>
          </View>

          {/* 3. List card — composed from <ListRow type='menu-option' />
              with <Divider /> between rows. */}
          <View
            style={{
              paddingHorizontal: spacing[16],
            }}
          >
            <View
              style={[
                {
                  backgroundColor: colors.surface.default,
                  borderRadius: radius.xl,
                  paddingVertical: spacing[12],
                  paddingHorizontal: spacing[16],
                  gap: spacing[12],
                },
                elevation.light.xs,
              ]}
            >
              <ListRow
                type="menu-option"
                icon="cart-outline"
                title="My orders"
                onPress={() => navigation.navigate('OrdersList')}
              />
              <Divider style="solid" />
              <ListRow
                type="menu-option"
                icon="clipboard-search-outline"
                title="Missing cashback"
                onPress={() =>
                  navigation.navigate('MissingCashbackDidYouShop', { backTo: 'back' })
                }
              />
              <Divider style="solid" />
              <ListRow
                type="menu-option"
                icon="chat-outline"
                title="Get help"
                onPress={() => navigation.navigate('GetHelp')}
              />
            </View>
          </View>

          {/* Recent store visits (P1-05) — from this phone's click-outs. */}
          <View style={{ paddingHorizontal: spacing[16] }}>
            <View
              style={[
                {
                  backgroundColor: colors.surface.default,
                  borderRadius: radius.xl,
                  padding: spacing[16],
                  gap: spacing[12],
                },
                elevation.light.xs,
              ]}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="body16SemiBold" color={colors.text.primary} accessibilityRole="header">
                  Recent store visits
                </Text>
                <Text variant="body12Regular" color={colors.text.secondary}>
                  Last 30 days
                </Text>
              </View>
              {visits.length === 0 ? (
                <Text variant="body14Regular" color={colors.text.secondary}>
                  No store visits yet. Shop through GainKaro and your visits show here.
                </Text>
              ) : (
                visits.slice(0, 5).map((v) => {
                  const fresh = Date.now() - v.at < 72 * 60 * 60 * 1000;
                  return (
                    <View key={`${v.slug}-${v.at}`} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12] }}>
                      <View
                        style={{
                          width: spacing[32],
                          height: spacing[32],
                          borderRadius: radius.full,
                          backgroundColor: colors.background.muted,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text variant="body14SemiBold" color={colors.text.secondary}>
                          {v.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text variant="body14SemiBold" color={colors.text.primary}>
                          {v.name}
                        </Text>
                        <Text variant="body12Regular" color={colors.text.secondary}>
                          {relativeDay(v.at, Date.now(), clockTime(v.at))}
                        </Text>
                      </View>
                      {fresh ? (
                        <View
                          style={{
                            paddingHorizontal: spacing[8],
                            paddingVertical: spacing[2],
                            borderRadius: radius.full,
                            backgroundColor: colors.feedback.warning.subtle,
                          }}
                        >
                          <Text variant="body12SemiBold" color={colors.feedback.warning.text}>
                            Waiting for order
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })
              )}
              {visits.length > 0 ? (
                <Text
                  variant="body14SemiBold"
                  color={colors.action.tertiary.text}
                  accessibilityRole="link"
                  onPress={() => navigation.navigate('MissingCashbackDidYouShop', { backTo: 'back' })}
                >
                  Visit tracked, order not showing after 72 hours? Raise a missing cashback claim
                </Text>
              ) : null}
            </View>
          </View>

          {offline && earnings && dataUpdatedAt ? (
            <Text
              variant="body12Regular"
              color={colors.text.secondary}
              style={{ paddingHorizontal: spacing[16] }}
            >
              You’re offline · Last updated {clockTime(dataUpdatedAt)}
            </Text>
          ) : null}
          </StaggeredEntrance>
        </ScrollView>
      </SafeAreaView>

      {/* Breakup sheets — opened by the masthead Cashback / Rewards cards. */}
      <EarningsBreakupSheet
        ref={cashbackSheetRef}
        variant="cashback"
        confirmed={earnings?.confirmedCashback ?? '—'}
        pending={earnings?.pending ?? '—'}
        paid={earnings?.paid ?? '—'}
      />
      <EarningsBreakupSheet
        ref={rewardsSheetRef}
        variant="rewards"
        confirmed={earnings?.rewardsConfirmed ?? '—'}
        pending={earnings?.rewardsPending ?? '—'}
        paid={earnings?.rewardsPaid ?? '—'}
      />

      {/* Withdraw gate sheets (₹0 / payout settling) — from useWithdrawGate. */}
      {gateSheets}

      {/* Pending-state sheet — opened from the Know Why? CTA. */}
      <EarningStatusSheet
        ref={earningStatusRef}
        amount={earnings?.pendingTotal ?? '—'}
      />

      {/* Paid breakdown — opened from the Paid row's "View" CTA. */}
      <EarningStatusSheet
        ref={paidStatusRef}
        variant="paid"
        amount={earnings?.paidTotal ?? '—'}
      />
    </View>
  );
}
