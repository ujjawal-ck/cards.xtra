/**
 * useWithdrawGate — the one check before the withdraw flow (Earnings
 * "Withdraw", Profile "Withdraw cashback"). Spec §3.6 gates, as Dialogs:
 *
 *   - balance couldn't load / confirmed amounts unknown → "Couldn't load
 *     your earnings" [Not now] [Try again] (P0-01: never withdraw on a guess)
 *   - a payout already in flight → "Withdrawal in progress" sheet
 *   - nothing confirmed, nothing pending → "No cashback yet"
 *   - nothing confirmed, some pending → "Your cashback is pending"
 *   - below the minimum → "Minimum withdrawal is ₹250"
 *   - else → the withdraw flow.
 *
 * Returns `startWithdraw` and `gateSheets` (the in-progress sheet; render
 * once in the screen).
 */
import React, { useRef } from 'react';

import { PaymentProcessingSheet } from '../../organisms';
import type { PaymentProcessingSheetRef } from '../../organisms';
import { analytics, Events } from '../../analytics';
import { useEarnings } from '../../query/useEarnings';
import { usePaymentInfo } from '../../query/usePaymentInfo';
import { formatINR } from '../../lib/money';
import { dialog } from '../../lib/dialog';

import { amountBucket, DEFAULT_MINIMUM_WITHDRAWAL } from '../../lib/amountBucket';

export { amountBucket, DEFAULT_MINIMUM_WITHDRAWAL };

export function useWithdrawGate({
  onProceed,
  onBrowseDeals,
}: {
  onProceed: () => void;
  onBrowseDeals: () => void;
}) {
  const earningsQ = useEarnings();
  const paymentQ = usePaymentInfo();
  const paymentInfo = paymentQ.data;
  const processingRef = useRef<PaymentProcessingSheetRef>(null);

  const startWithdraw = async (): Promise<void> => {
    let e = earningsQ.data;
    let p = paymentInfo;
    if (!e || !p) {
      try {
        const [er, pr] = await Promise.all([
          e ? Promise.resolve({ data: e }) : earningsQ.refetch(),
          p ? Promise.resolve({ data: p }) : paymentQ.refetch(),
        ]);
        e = er.data;
        p = pr.data;
      } catch {
        // handled below
      }
    }
    if (!e || !p || !e.withdrawableKnown) {
      dialog.show({
        type: 'dual',
        media: 'error',
        title: 'Couldn’t load your earnings',
        body: 'Check your connection and try again.',
        secondaryLabel: 'Not now',
        primaryLabel: 'Try again',
        onPrimary: () => void startWithdraw(),
      });
      return;
    }

    // Withdrawable = confirmed cashback + confirmed rewards (P0-01).
    const balance = e.combinedNum;
    const minimum = p.paymentThreshold || DEFAULT_MINIMUM_WITHDRAWAL;
    analytics.track(Events.WITHDRAW_START, {
      has_balance: balance > 0,
      confirmed_bucket: amountBucket(balance),
      payment_in_process: !!p.paymentInProcess,
    });

    if (p.paymentInProcess) {
      processingRef.current?.present();
    } else if (balance <= 0) {
      const hasPending = e.pendingTotal !== '—' && e.pendingTotal !== formatINR(0);
      dialog.show(
        hasPending
          ? {
              type: 'single',
              media: 'empty',
              title: 'Your cashback is pending',
              body: `You have ${e.pendingTotal} pending in your CashKaro account. You can withdraw it once it’s confirmed. Stores confirm after their return period.`,
              primaryLabel: 'Got it',
            }
          : {
              type: 'single',
              media: 'empty',
              title: 'No cashback yet',
              body: 'Shop through GainKaro and your cashback shows here. Shopped already? Orders show as pending within 72 hours.',
              primaryLabel: 'Got it',
            },
      );
    } else if (balance < minimum) {
      dialog.show({
        type: 'single',
        media: 'alert',
        title: `Minimum withdrawal is ${formatINR(minimum)}`,
        body: `You have ${formatINR(balance)} confirmed. You can withdraw from ${formatINR(minimum)}.`,
        primaryLabel: 'Got it',
      });
    } else {
      onProceed();
    }
  };

  const gateSheets = (
    <PaymentProcessingSheet
      ref={processingRef}
      amount={formatINR(paymentInfo?.paymentInProcessAmount ?? 0)}
      onBrowseDeals={onBrowseDeals}
    />
  );

  return { startWithdraw, gateSheets };
}
