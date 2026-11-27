/**
 * WithdrawSuccess — Figma withdraw/.../success (2898:165272).
 *
 * Final screen of the UPI withdraw flow. Composition of existing
 * components:
 *   - <Header leading='close' align='end' />                (organism — close-
 *       only, pushed right)
 *   - <FooterButtons buttons='single' size=44 />            (organism)
 *
 * ⚠️ ASSET PENDING — no success animation ships in the repo yet (searched
 * src/assets: only splash-animation.json). The brief mentions a success
 * GIF; once it's added (e.g. src/assets/animations/withdraw-success.gif)
 * the SuccessMark placeholder becomes a one-line swap (see TODO below).
 * I do NOT fake it: SuccessMark is an explicit, flagged placeholder.
 *
 * "Continue Shopping" and the close ✕ both exit the withdraw stack back
 * to the Home tab.
 */
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusAwareStatusBar as StatusBar } from '../../navigation/FocusAwareStatusBar';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import LottieView from 'lottie-react-native'; // enable with the asset (see header)

import { Text, Icon } from '../../atoms';
import { Header, FooterButtons } from '../../organisms';
import { colors, spacing, radius, iconSize } from '../../tokens';
import type {
  WithdrawStackParamList,
  RootStackParamList,
} from '../../navigation/types';
import { formatRupees } from './amount';
import type { WithdrawMethod } from '../../navigation/types';
import { play } from '../../lib/haptics';
import { analytics, Events } from '../../analytics';
import { amountBucket } from '../../lib/amountBucket';

type Nav = NativeStackNavigationProp<WithdrawStackParamList, 'WithdrawSuccess'>;
type Rt = RouteProp<WithdrawStackParamList, 'WithdrawSuccess'>;

// Success copy (Figma 45:11537 / 45:11572 / 63:4557, P0-09): the payout was
// REQUESTED, not paid. No "we'll notify you" — the app has no push.
function successCopy(
  method: WithdrawMethod,
  amount: number,
  destination?: string,
): { title: string; body: string } {
  const money = formatRupees(amount);
  const track = 'Usually within 72 hours. Track it in Earnings.';
  switch (method) {
    case 'amazon':
      return { title: 'Withdrawal requested', body: `${money} to your Amazon Pay Balance. ${track}` };
    case 'flipkart':
      return {
        title: 'Withdrawal requested',
        body: `${money} as a Flipkart Gift Card${destination ? ` to ${destination}` : ''}. ${track}`,
      };
    case 'upi':
    case 'bank':
    default:
      return { title: 'Withdrawal requested', body: `${money}${destination ? ` to ${destination}` : ''}. ${track}` };
  }
}

// Backdrop circle that hosts the success animation (Figma Ellipse 172).
const SUCCESS_CIRCLE = 172;
// Body copy width (~295 in Figma) — kept as a screen-local layout const.
const BODY_MAX_WIDTH = 295;

/**
 * Placeholder for the missing success Lottie. Flagged, NOT a silent
 * static substitute — a light-green circle with a check mark so the
 * screen reads while the real animation asset is pending.
 */
function SuccessMark() {
  return (
    <View
      style={{
        width: SUCCESS_CIRCLE,
        height: SUCCESS_CIRCLE,
        borderRadius: radius.full,
        backgroundColor: colors.feedback.success.subtle,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* TODO(asset): replace this Icon with the success GIF once it's
          added, e.g.:
            <Image
              source={require('../../assets/animations/withdraw-success.gif')}
              style={{ width: SUCCESS_CIRCLE, height: SUCCESS_CIRCLE }}
              resizeMode="contain"
            />
          (RN <Image> animates GIFs in Expo Go.) */}
      <Icon
        name="check-circle-filled"
        size={iconSize[56]}
        color={colors.feedback.success.default}
      />
    </View>
  );
}

export function WithdrawSuccess() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const insets = useSafeAreaInsets();

  const { title, body } = successCopy(params.method, params.amount, params.destination);

  // Celebrate the completed withdrawal once, on mount.
  useEffect(() => {
    play('success');
    analytics.track(Events.WITHDRAW_SUCCESS, { method: params.method, amount_bucket: amountBucket(params.amount) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Exit the whole withdraw stack: X → Home, "Go to Earnings" → Earnings.
  const exitTo = (screen: 'Home' | 'Earnings') =>
    navigation
      .getParent<NativeStackNavigationProp<RootStackParamList>>()
      ?.navigate('MainTabs', { screen });
  const exitToHome = () => exitTo('Home');

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />

      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header leading="close" align="end" onLeadingPress={exitToHome} />

        {/* Centre block */}
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing[24],
          }}
        >
          <SuccessMark />

          {/* Amount + headline (single block, centred) */}
          <View style={{ alignItems: 'center', gap: spacing[12] }}>
            <Text
              variant="heading24Bold"
              color={colors.text.primary}
              align="center"
            >
              {title}
            </Text>

            <Text
              variant="body14Regular"
              color={colors.text.secondary}
              align="center"
              style={{ maxWidth: BODY_MAX_WIDTH, paddingHorizontal: spacing[24] }}
            >
              {body}
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Footer pinned bottom — Shadow/Light/Up via FooterButtons default. */}
      <FooterButtons
        buttons="single"
        size={52}
        color="main"
        primaryLabel="Go to Earnings"
        onPrimary={() => exitTo('Earnings')}
        style={{ paddingBottom: insets.bottom }}
      />
    </View>
  );
}
