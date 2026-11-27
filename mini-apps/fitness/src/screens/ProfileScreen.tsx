/**
 * ProfileScreen — Figma profile/landing (4439:291686).
 *
 * Pure composition of existing components — no new molecules:
 *   - <Masthead variant="profile">  (organism, owns its own Edit
 *                                    Profile Button + avatar etc.)
 *   - <ListRow type="menu-option">  (molecule, ×8 across three lists)
 *   - <Divider style="solid">       (atom, separators between rows)
 *   - <Button variant="destructive">  red pill Logout trigger (atom) —
 *     opens the log-out Dialog rather than signing out directly.
 *
 * Navigation note: src/navigation/TabNavigator.tsx already wires
 * ProfileScreen to the Profile tab and floats the BottomNav via its
 * own `tabBar` prop, so no <BottomNav> is rendered here (same
 * pattern as Earnings / Offers).
 */
import React, { useRef } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';

import { Text, Divider, Icon } from '../atoms';
import { ListRow } from '../molecules';
import { Masthead, StaggeredEntrance, GuestPrompt } from '../organisms';
import {
  colors,
  spacing,
  radius,
  elevation,
  borderWidth,
  iconSize, opacity, motion } from '../tokens';
import { useProfile } from '../query/useProfile';
import { useEarnings } from '../query/useEarnings';
import { dialog } from '../lib/dialog';
import { emailSupport, requestAccountDeletion } from '../lib/support';
import { useAuth } from '../auth/AuthContext';
import { analytics, Events } from '../analytics';
import { nameInitials } from '../lib/nameInitials';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useWithdrawGate } from './withdraw/useWithdrawGate';
import { SUPPORT_EMAIL } from '../config/support';
import { maskEmail, maskMobileShort } from '../lib/mask';
import { useFloatingNavClearance } from '../navigation/floatingNav';

// Profile sits inside the bottom-tab navigator, which is itself a screen of
// the root stack. To push a root-stack route (MissingCashbackDidYouShop or
// ReviewUs) the screen needs both nav contexts stitched together.
type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ProfileScreen() {
  // Scroll padding that clears the floating tab bar (+ Android nav bar).
  const navClearance = useFloatingNavClearance();
  // Re-tapping this tab in the bottom nav scrolls back to the top.
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const navigation = useNavigation<Nav>();
  const { data: profile } = useProfile();
  const { data: earnings } = useEarnings();
  const { signOut, displayName, status } = useAuth();
  // Login is optional: signed out, the account card and account-only rows
  // (earnings, withdraw, missing cashback, logout) give way to a login prompt;
  // help, call, review and privacy still work.
  const signedOut = status === 'unauthenticated';
  const insets = useSafeAreaInsets();

  // Same entry check as Earnings' Withdraw button (₹0 / payout settling).
  // Navigating straight to WithdrawStack let a ₹0 account open the payout
  // methods.
  const { startWithdraw, gateSheets } = useWithdrawGate({
    onProceed: () => navigation.navigate('WithdrawStack'),
    onBrowseDeals: () => navigation.navigate('Home'),
  });

  // Display values from the real profile (fall back while loading). The local
  // displayName (chosen in the first-time prompt, or auto-assigned on skip)
  // wins over the backend fullname — there's no profile-update API, so the
  // name the user picked on Home lives client-side.
  const name = displayName || profile?.fullname || undefined;
  // Masked contact line, Figma 4448:23847: "ma****an@gmail.com · 83********24".
  // (Was the full, unmasked email + last 4 digits — it wrapped to two lines
  // and pushed Edit Profile out of the card.)
  const email = maskEmail(profile?.email);
  const mobile = maskMobileShort(profile?.mobileNumber);
  const contact = [email, mobile].filter(Boolean).join(' · ') || undefined;
  // First + last initial ("Praveen Singh" → "PS"); single names → one letter.
  const avatarInitial = nameInitials(name);

  // Track a profile menu-row tap, then run its action. `item` is a stable
  // analytics key (not the visible label) so renames don't break funnels.
  const onMenu = (item: string, action?: () => void) => () => {
    analytics.track(Events.PROFILE_MENU_SELECT, { item });
    action?.();
  };

  const handleLogout = async () => {
    await signOut();
    // Login is optional, so logging out keeps the person in the app as a
    // guest (Home), rather than sending them back through onboarding.
    navigation
      .getParent<NativeStackNavigationProp<RootStackParamList>>()
      ?.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  // Log out (Figma 45:15644): a Dialog, not a bespoke sheet.
  const confirmLogout = () =>
    dialog.show({
      type: 'dual',
      title: 'Log out?',
      body: 'You’ll need your phone number and an OTP to log in again. Your earnings stay safe.',
      secondaryLabel: 'Cancel',
      primaryLabel: 'Log out',
      onPrimary: () => void handleLogout(),
    });

  // Delete account (P0-07, user decision: request via CashKaro support).
  const confirmDelete = () => {
    const balance =
      earnings && earnings.withdrawableKnown && earnings.pendingTotal !== '—'
        ? `Your ${earnings.combined} confirmed and ${earnings.pendingTotal} pending cashback is lost`
        : 'Any cashback balance is lost';
    dialog.show({
      type: 'destructive',
      media: 'alert',
      haptic: 'none',
      title: 'Delete your account?',
      body: `This deletes your CashKaro account, order history and missing cashback claims. ${balance} and can’t be withdrawn later. CashKaro’s support team completes the deletion.`,
      secondaryLabel: 'Cancel',
      primaryLabel: 'Request deletion',
      onPrimary: () => {
        void requestAccountDeletion(mobile || undefined).then((opened) => {
          if (!opened) {
            dialog.show({
              type: 'single',
              media: 'error',
              title: 'Couldn’t open your email app',
              body: `Email ${SUPPORT_EMAIL} from your registered email with the subject “Delete my CashKaro account”.`,
              primaryLabel: 'Got it',
            });
            return;
          }
          dialog.show({
            type: 'single',
            title: 'Send the email to finish',
            body: 'Your email app has the request ready. Once you send it, CashKaro’s support team deletes your account and replies by email. We’ll log you out now.',
            primaryLabel: 'Got it',
            onPrimary: () => void handleLogout(),
          });
        });
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />

      <SafeAreaView edges={['left', 'right']} style={{ flex: 1 }}>
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: navClearance,
          }}
        >
          {/* Staggered entrance — masthead + each list card fade + rise into
              place in sequence, replaying on every tab focus. Section `gap`
              moved here so it spaces the cascade's wrapper rows. */}
          <StaggeredEntrance replayOnFocus={false} style={{ gap: spacing[16] }}>
          {/* 1. Masthead — REUSED 'profile' variant (defaults match
              spec: Manikandan / maan@gmail.com · 8324 + saffron
              avatar + cobalt Edit Profile via the Button atom). */}
          {signedOut ? (
            <View style={{ paddingHorizontal: spacing[16], paddingTop: insets.top + spacing[16] }}>
              <GuestPrompt
                icon="feat-rewards-outline"
                title="Your CashKaro account"
                body="Log in to see your cashback and withdraw it to UPI or a gift card. New here? The same OTP creates your CashKaro account."
                onLogin={() => {
                  analytics.track(Events.LOGIN_PROMPT_TAP, { source: 'profile' });
                  navigation.navigate('Onboarding', { login: true });
                }}
              />
            </View>
          ) : (
          <Masthead
            variant="profile"
            name={name}
            contact={contact}
            avatarInitial={avatarInitial}
          />
          )}

          {/* 2. List #1 — 4 rows (earnings, payments, history, missing) */}
          {signedOut ? null : (
          <View style={{ paddingHorizontal: spacing[16] }}>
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
              {/* `nav-*` icons bake a white fill for the dark tab bar and
                  ignore the tint — invisible on this white card. Use a
                  tintable outline icon so it renders like the others. */}
              <ListRow
                type="menu-option"
                icon="feat-savings-outline"
                title="My earnings"
                onPress={onMenu('earnings', () => navigation.navigate('Earnings'))}
              />
              <Divider style="solid" />
              <ListRow
                type="menu-option"
                icon="wallet-outline"
                title="Withdraw cashback"
                onPress={onMenu('withdraw', startWithdraw)}
              />
              {/* "Payment History" row intentionally hidden: the
                  ProfilePaymentHistory screen still renders Figma sample
                  payouts (₹80.80 …), not /payment/history data, and a row
                  that does nothing is a dead end. Restore it (navigate to
                  'ProfilePaymentHistory') once the live history is mapped. */}
              <Divider style="solid" />
              {/* `desc-*` icons bake multi-colour illustrations; on this
                  list it clashed with the clean outline icons. Use a
                  tintable outline glyph so it matches the row theme. */}
              <ListRow
                type="menu-option"
                icon="clipboard-search-outline"
                title="Missing cashback"
                onPress={onMenu('missing_cashback', () =>
                  navigation.navigate('MissingCashbackDidYouShop', { backTo: 'back' })
                )}
              />
            </View>
          </View>

          )}

          {/* 3. List #2 — 3 rows (help, call, review) */}
          <View style={{ paddingHorizontal: spacing[16] }}>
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
                // Figma 4448:23859: chat bubble (was a headset).
                icon="chat-outline"
                title="Get help"
                onPress={onMenu('get_help', () => navigation.navigate('GetHelp'))}
              />
              <Divider style="solid" />
              <ListRow
                type="menu-option"
                icon="message-outline"
                title="Email us"
                onPress={onMenu('email_us', () => void emailSupport({ maskedPhone: mobile || undefined }))}
              />
              {/* "Review Us" hidden: its screen shows made-up reviews and a
                  made-up "7,338 and counting" counter, and Write Review
                  discards the text (no feedback API). Restore it with a
                  store-listing link or a real feedback endpoint. */}
            </View>
          </View>

          {/* 4. List #3 — 1 row (privacy) */}
          <View style={{ paddingHorizontal: spacing[16] }}>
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
                // Figma 4448:23861 lock glyph — outline + tintable like every
                // other menu icon (desc-approve baked a green filled badge).
                icon="lock-outline"
                title="Privacy policy"
                onPress={onMenu('privacy_policy', () => navigation.navigate('PrivacyPolicy'))}
              />
              {signedOut ? null : (
                <>
                  <Divider style="solid" />
                  <ListRow
                    type="menu-option"
                    icon="help-user-off-outline"
                    title="Delete account"
                    onPress={onMenu('delete_account', confirmDelete)}
                  />
                </>
              )}
            </View>
          </View>

          {/* 5. Logout — Figma 4448:23863: a left-aligned row in the 16-px
              gutter, Body/14/Medium in feedback/error (was a centred
              outlined pill). Opens the confirmation sheet. Signed in only. */}
          {signedOut ? null : (
          <View style={{ paddingHorizontal: spacing[16] }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log out"
              onPress={confirmLogout}
              hitSlop={spacing[8]}
              style={({ pressed }) => ({
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing[12],
                paddingVertical: spacing[12],
                paddingHorizontal: spacing[12],
                opacity: pressed ? opacity[60] : 1,
                transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
              })}
            >
              <Icon
                name="logout-outline"
                size={iconSize[24]}
                color={colors.feedback.error.default}
              />
              <Text variant="body14Medium" color={colors.feedback.error.text}>
                Log out
              </Text>
            </Pressable>
          </View>
          )}
          </StaggeredEntrance>
        </ScrollView>
      </SafeAreaView>

      {/* Status-bar backing: the list scrolls edge-to-edge, so without this
          the masthead's Edit Profile button slid under (and over) the
          status-bar icons. Same colour as the screen background. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: insets.top,
          backgroundColor: colors.background.muted,
        }}
      />

      {/* Logout confirmation — opened by the Logout row; "Yes" signs out. */}


      {/* Withdraw gate sheets (₹0 / payout settling) — from useWithdrawGate. */}
      {gateSheets}
    </View>
  );
}
