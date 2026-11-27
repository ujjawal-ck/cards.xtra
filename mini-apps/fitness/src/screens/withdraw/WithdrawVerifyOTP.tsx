/**
 * WithdrawVerifyOTP — shared OTP step for every withdraw method.
 *   Figma 3248:13095 / 3277:14192 (gift card) + error 3283:50761 / expired
 *   3283:51654.
 *
 * 6-digit payment OTP (CashKaro /users/sendotp → /users/verify). On verify
 * success it submits the carried `draft` via /payment/paymentV1 (UPI / Amazon
 * / Flipkart), then routes to the method-specific success screen.
 *
 * States: invalid OTP → "Enter a valid OTP"; resend timer hits 0 → "OTP is
 * expired" + Resend (re-sends a fresh OTP). A submit failure (e.g. invalid
 * UPI/email) surfaces as an alert.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useKeyboardPadding } from '../../lib/useKeyboardInset';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusAwareStatusBar as StatusBar } from '../../navigation/FocusAwareStatusBar';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, OtpInput } from '../../atoms';
import { Header, Masthead, FooterButtons } from '../../organisms';
import { colors, spacing } from '../../tokens';
import { analytics, Events } from '../../analytics';
import { play } from '../../lib/haptics';
import type { RootStackParamList, WithdrawStackParamList } from '../../navigation/types';
import { useAuth } from '../../auth/AuthContext';
import {
  sendPaymentRequestOTP,
  verifyPaymentRequestOTP,
  verifyHasError,
} from '../../api/payments';
import { ApiError } from '../../api/client';
import { useWithdraw, PayoutInFlightError, PayoutUnknownError } from '../../query/mutations/withdraw';
import { formatRupees } from './amount';
import { dialog } from '../../lib/dialog';
import { saveCheckingWithdrawal } from '../../lib/withdrawalRecords';
import { amountBucket } from '../../lib/amountBucket';

const METHOD_LABEL: Record<string, string> = {
  upi: 'UPI',
  amazon: 'Amazon Pay Balance',
  flipkart: 'Flipkart Gift Card',
};
import { withdrawTitle, withdrawSubtitle } from './labels';

type Nav = NativeStackNavigationProp<WithdrawStackParamList, 'WithdrawVerifyOTP'>;
type Rt = RouteProp<WithdrawStackParamList, 'WithdrawVerifyOTP'>;

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

type OtpError = 'none' | 'invalid' | 'expired';

export function WithdrawVerifyOTP() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const insets = useSafeAreaInsets();
  const keyboardPad = useKeyboardPadding();
  const { accessToken } = useAuth();
  const { draft, maskedMobile } = params;
  const withdraw = useWithdraw();

  const [otp, setOtp] = useState('');
  const [otpGuid, setOtpGuid] = useState(params.otpGuid);
  const [busy, setBusy] = useState(false); // verifying + submitting
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [error, setError] = useState<OtpError>('none');

  // Resend countdown — paused while busy. Reaching 0 only re-enables
  // "Resend"; it does NOT expire the code. It used to mark the OTP expired
  // after 30 s and block Verify, so a user who took 35 s to read the SMS
  // couldn't submit a code the server would still accept.
  useEffect(() => {
    if (busy || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, busy]);

  // Synchronous re-entry guard. `busy` is React state, so the auto-submit
  // effect and a Verify tap landing in the same frame could both pass the
  // `busy` check and submit the payout twice.
  const inFlight = useRef(false);
  // otpGuids whose payout POST went out but whose outcome is unknown (timeout /
  // network drop). Never auto-resubmit those: the server may already have
  // accepted the withdrawal, and a retry could request a second payout.
  const unconfirmedGuids = useRef(new Set<string>());

  const goToEarnings = () =>
    navigation
      .getParent<NativeStackNavigationProp<RootStackParamList>>()
      ?.navigate('MainTabs', { screen: 'Earnings' });

  // Outcome unknown (P0-09): keep a local "Checking" record so Earnings and
  // Withdrawals show it, and never invite a blind retry.
  const showUnconfirmed = () => {
    void saveCheckingWithdrawal({
      amount: draft.amount,
      method: METHOD_LABEL[draft.method] ?? 'Withdrawal',
      destination: draft.upiId ?? draft.email ?? draft.mobile ?? '',
    });
    dialog.show({
      type: 'dual',
      media: 'alert',
      dismissible: false,
      title: 'We couldn’t confirm your withdrawal',
      body: 'It may have gone through. We’ve added it to Withdrawals in Earnings as “Checking”. Don’t withdraw again until it updates.',
      secondaryLabel: 'Got it',
      primaryLabel: 'Go to Earnings',
      onPrimary: goToEarnings,
    });
  };

  const verifyAndPay = async () => {
    if (inFlight.current || busy || otp.length !== OTP_LENGTH) return;
    if (!accessToken || !otpGuid) {
      dialog.show({
        type: 'dual',
        media: 'alert',
        title: 'OTP session expired',
        body: 'Request a new OTP.',
        secondaryLabel: 'Not now',
        primaryLabel: 'Resend OTP',
        onPrimary: () => void handleResend(),
      });
      return;
    }
    if (unconfirmedGuids.current.has(otpGuid)) {
      showUnconfirmed();
      return;
    }
    inFlight.current = true;
    setBusy(true);
    const done = () => {
      inFlight.current = false;
      setBusy(false);
    };

    // 1) Verify OTP.
    let verifyRes: any;
    try {
      verifyRes = await verifyPaymentRequestOTP(accessToken, otpGuid, otp);
    } catch (e) {
      done();
      play('error');
      // A timeout / network drop is not a wrong OTP — don't tell the user it is.
      if (e instanceof ApiError && e.status === 0) {
        dialog.show({
          type: 'single',
          media: 'connection',
          title: 'Connection problem',
          body: 'Check your connection and try again.',
          primaryLabel: 'Got it',
        });
      } else {
        setError(e instanceof ApiError && /expire/i.test(e.message) ? 'expired' : 'invalid');
        setOtp('');
      }
      return;
    }
    if (verifyHasError(verifyRes)) {
      done();
      play('error');
      setError('invalid');
      setOtp('');
      return;
    }

    // 2) Submit the payment for the chosen method.
    try {
      const { method, paymentType } = draft;
      const outcome = await withdraw.mutateAsync({ draft, otpGuid });
      // Payout request accepted — the withdraw conversion.
      analytics.track(Events.WITHDRAW_SUBMIT, {
        method,
        payment_type: paymentType,
        amount_bucket: amountBucket(draft.amount),
        recheck: outcome.status === 'submitted_after_recheck',
      });
      inFlight.current = false;
      // Replace the whole withdraw stack with the success screen: Back from
      // success used to reopen this OTP screen frozen behind its busy overlay
      // (and could invite a resubmit).
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'WithdrawSuccess',
            params: { amount: draft.amount, method, destination: draft.upiId ?? draft.email ?? draft.mobile },
          },
        ],
      });
    } catch (e: any) {
      // Another submit is already running: leave the busy overlay up.
      if (e instanceof PayoutInFlightError) return;
      done();
      play('error');
      if (e instanceof PayoutUnknownError || (e instanceof ApiError && e.status === 0)) {
        // Timed out / connection dropped AFTER the request was sent: the
        // outcome is unknown, so don't claim it failed or invite a blind retry.
        unconfirmedGuids.current.add(otpGuid);
        showUnconfirmed();
      } else {
        dialog.show({
          type: 'single',
          media: 'error',
          title: 'Withdrawal failed',
          body: 'Your confirmed balance is unchanged. Try again.',
          primaryLabel: 'Got it',
        });
      }
    }
  };

  // Auto-submit once the final digit lands.
  useEffect(() => {
    if (otp.length === OTP_LENGTH && !busy) verifyAndPay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  const handleChange = (v: string) => {
    setOtp(v);
    if (error !== 'none') setError('none');
  };

  const handleResend = async () => {
    if (!accessToken || busy) return;
    setBusy(true);
    try {
      const { otpGuid: fresh } = await sendPaymentRequestOTP(accessToken);
      analytics.track(Events.WITHDRAW_OTP_RESEND);
      setOtpGuid(fresh);
      setOtp('');
      setError('none');
      setSeconds(RESEND_SECONDS);
    } catch (e: any) {
      dialog.show({
        type: 'single',
        media: 'error',
        title: 'Couldn’t resend the OTP',
        body: 'Try again.',
        primaryLabel: 'Got it',
      });
    } finally {
      setBusy(false);
    }
  };

  const otpState = error !== 'none' ? 'error' : busy ? 'default' : undefined;
  const otpHint =
    error === 'invalid'
      ? 'That OTP isn’t right. Check the SMS and try again.'
      : error === 'expired'
      ? 'This OTP has expired. Tap Resend.'
      : undefined; // no hint below the boxes unless there's an error (was placeholder "Help text")
  const otpResend = busy ? 'hidden' : seconds <= 0 ? 'ready' : 'timer';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />

      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <View style={{ gap: spacing[24] }}>
          <Header
            leading="back"
            title={withdrawTitle(draft.paymentType)}
            onLeadingPress={() => navigation.goBack()}
          />

          <Masthead
            variant="payment"
            amount={formatRupees(draft.amount)}
            subtitle={withdrawSubtitle(draft.paymentType)}
          />

          <View style={{ gap: spacing[24] }}>
            <View style={{ gap: spacing[8] }}>
              <Text
                variant="body16SemiBold"
                color={colors.text.primary}
                style={{ paddingHorizontal: spacing[16] }}
              >
                Verify Using OTP
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  paddingHorizontal: spacing[16],
                }}
              >
                <Text variant="body14Medium" color={colors.text.primary}>
                  OTP sent to {maskedMobile || 'your registered number'}
                </Text>
                <Pressable
                  onPress={() => navigation.goBack()}
                  hitSlop={spacing[8]}
                  accessibilityRole="button"
                  // Goes back to the UPI / Amazon / Flipkart form; the OTP
                  // number itself can't be changed here.
                  accessibilityLabel="Edit details"
                >
                  <Text variant="caption10SemiBold" color={colors.text.link}>
                    Edit details
                  </Text>
                </Pressable>
              </View>
            </View>

            <OtpInput
              length={OTP_LENGTH}
              value={otp}
              onChangeText={handleChange}
              state={otpState}
              autoFocus
              hint={otpHint}
              resend={otpResend}
              seconds={seconds}
              onResend={handleResend}
            />
          </View>
        </View>
      </SafeAreaView>

      {/* Lifts the footer above the keyboard. KeyboardAvoidingView did
          nothing on Android under edge-to-edge (see useKeyboardInset.ts),
          so the keys covered the CTA and T&C checkbox. */}
      <Animated.View style={keyboardPad}>
        <FooterButtons
          buttons="single"
          size={52}
          color="second"
          primaryLabel="Verify OTP"
          primaryLoading={busy}
          onPrimary={verifyAndPay}
          style={{ paddingBottom: insets.bottom }}
        />
      </Animated.View>

      {/* Block input while verifying/submitting (Figma "verifying" overlay). */}
      {busy ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityElementsHidden
          onPress={() => undefined}
        />
      ) : null}
    </View>
  );
}
