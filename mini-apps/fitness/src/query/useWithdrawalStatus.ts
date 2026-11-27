/**
 * useWithdrawalStatus — what the app knows about withdrawals (P0-09):
 *   - in progress: the server says a payout is being processed
 *     (`payment/payment` code 5002, `paymentInProcessAmount`);
 *   - checking: a request the app couldn't confirm (local record);
 *   - none.
 * When the server shows a payout in progress, the local "checking" record
 * is cleared: the request reached CashKaro.
 *
 * Withdrawal history needs a `payment/history` route that the BFF doesn't
 * allow yet, so there are no past rows (never invented ones).
 */
import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { usePaymentInfo } from './usePaymentInfo';
import {
  loadCheckingWithdrawal,
  clearCheckingWithdrawal,
  type CheckingState,
} from '../lib/withdrawalRecords';

export type WithdrawalStatus =
  | { kind: 'loading' }
  | { kind: 'none' }
  | { kind: 'inProgress'; amount: number }
  | { kind: 'checking'; checking: CheckingState };

export function useWithdrawalStatus(): { status: WithdrawalStatus; refetch: () => void } {
  const paymentQ = usePaymentInfo();
  const [checking, setChecking] = useState<CheckingState | null | undefined>(undefined);

  const reload = useCallback(() => {
    loadCheckingWithdrawal().then(setChecking);
  }, []);
  useFocusEffect(reload);

  const inProcess = paymentQ.data?.paymentInProcess ? paymentQ.data.paymentInProcessAmount : null;
  useEffect(() => {
    if (inProcess !== null && checking) {
      void clearCheckingWithdrawal().then(() => setChecking(null));
    }
  }, [inProcess, checking]);

  let status: WithdrawalStatus;
  if (inProcess !== null) status = { kind: 'inProgress', amount: inProcess };
  else if (checking) status = { kind: 'checking', checking };
  else if (checking === undefined || (!paymentQ.data && paymentQ.isPending)) status = { kind: 'loading' };
  else status = { kind: 'none' };

  return {
    status,
    refetch: () => {
      reload();
      void paymentQ.refetch();
    },
  };
}
