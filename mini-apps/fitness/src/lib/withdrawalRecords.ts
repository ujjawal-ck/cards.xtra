/**
 * withdrawalRecords.ts — withdrawals the app couldn't confirm (P0-09).
 *
 * When `payment/paymentV1` gives no clear answer (timeout, connection drop),
 * the request may have gone through. Retrying could pay twice, so instead we
 * keep a local "Checking" record: Earnings and Withdrawals show it, and the
 * Withdraw button warns against withdrawing again until it clears. A record
 * clears when the server shows a payout in progress, or after 24 hours with
 * nothing from the server ("Not sent · Your confirmed balance is unchanged").
 */
import * as SecureStore from 'expo-secure-store';

const KEY = 'gk_withdrawal_checking';
export const CHECKING_TTL_MS = 24 * 60 * 60 * 1000;

export interface CheckingWithdrawal {
  /** Exact rupees. */
  amount: number;
  /** "UPI" / "Amazon Pay Balance" / "Flipkart Gift Card". */
  method: string;
  /** UPI ID, Amazon number or email, as the user typed it. */
  destination: string;
  at: number;
}

export async function saveCheckingWithdrawal(record: Omit<CheckingWithdrawal, 'at'>, now = Date.now()): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify({ ...record, at: now }));
  } catch {
    // best effort
  }
}

export interface CheckingState {
  record: CheckingWithdrawal;
  /** Past 24 h with no sign of it on the server. */
  expired: boolean;
}

export async function loadCheckingWithdrawal(now = Date.now()): Promise<CheckingState | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    const record = JSON.parse(raw) as CheckingWithdrawal;
    if (typeof record?.amount !== 'number' || typeof record.at !== 'number') return null;
    return { record, expired: now - record.at > CHECKING_TTL_MS };
  } catch {
    return null;
  }
}

export async function clearCheckingWithdrawal(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    // best effort
  }
}
