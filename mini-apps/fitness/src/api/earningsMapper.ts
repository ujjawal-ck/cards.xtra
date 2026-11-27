/**
 * earningsMapper.ts — CashKaro `GET /users/earnings` → EarningsScreen shape.
 *
 * Confirmed shape (staging): `data` is an ARRAY of one `user` row; amounts are
 * decimal strings ("22991.60"). Fields used:
 *   total_earned · total_cashback_earned · total_rewards_earned ·
 *   confirmed_cashback · pending_cashback · paid_cashback ·
 *   confirmed_rewards · pending_rewards · paid_rewards
 *   (also: payment_threshold, firstname/email — not shown here).
 *
 * Withdrawable = confirmed cashback + CONFIRMED rewards. `total_rewards_earned`
 * is lifetime (paid + pending + confirmed) and must never count as
 * withdrawable (PM review P0-01). When the confirmed amounts can't be read,
 * `withdrawableKnown` is false: the screen shows "—" and Withdraw is blocked,
 * never a guessed 0 or the lifetime total.
 */
import { formatINR } from '../lib/money';
interface EarningsValues {
  /** "₹1,500" — all-time / total earnings (masthead headline). */
  totalEarnings: string;
  /** "₹1500.0" — total cashback (masthead stat). */
  cashbackValue: string;
  /** "₹0.0" — lifetime rewards (masthead stat). Not withdrawable. */
  rewardsValue: string;
  /** Pending cashback + pending rewards (Home earnings strip). "—" when unknown. */
  pendingTotal: string;
  /** Paid cashback + paid rewards. "—" when unknown. */
  paidTotal: string;
  /** "₹542.40" confirmed cashback alone; "—" when unknown. */
  confirmedCashback: string;
  /** "Cashback ₹542.40 + rewards ₹698.20" under the Confirmed amount. */
  confirmedSplit: string;
  /** Which needed amounts are missing (partial-data state). */
  missing: { cashback: boolean; rewards: boolean };
  /** Rewards breakup: confirmed (withdrawable), pending and paid. "—" when unknown. */
  rewardsConfirmed: string;
  rewardsPending: string;
  rewardsPaid: string;
  /** "₹1500.0" — confirmed, withdrawable. */
  confirmed: string;
  /** "₹0.0" — pending. */
  pending: string;
  /** "₹0.0" — already paid out to the user. */
  paid: string;
  /** Confirmed cashback + confirmed rewards, the total available to
   *  withdraw ("Cashback + Reward"). "—" when `withdrawableKnown` is false. */
  combined: string;
  /** Numeric bucket amounts (₹, rounded) — used by the withdraw flow to
   *  thread the chosen bucket's value through navigation params (the
   *  string fields above are display-only). */
  confirmedNum: number;
  rewardsNum: number;
  combinedNum: number;
  /** False when the confirmed cashback or confirmed rewards can't be read:
   *  the app must not offer a withdrawal on a guessed balance. */
  withdrawableKnown: boolean;
  /** True when the API actually returned usable numbers. */
  hasData: boolean;
}

function toAmount(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const t = String(v).trim();
  // Only a plain (optionally signed, comma-grouped) decimal counts. "",
  // "N/A", "1e3", "12.34.56" are NOT amounts — they used to read as 0, 13
  // or 0 and still mark the response as "hasData". The minus sign is kept
  // (it was stripped, so a -₹50 reversal showed as ₹50).
  const m = t.replace(/[₹,\s]/g, '').match(/^-?\d+(\.\d+)?$/);
  return m ? Number(m[0]) : null;
}

const money = formatINR;

export function mapEarnings(res: any): EarningsValues {
  // `data` is an array of one `user` row.
  const row = Array.isArray(res?.data) ? res.data[0] : res?.data;
  const a: Record<string, unknown> = row?.attributes ?? {};

  const confirmed = toAmount(a.confirmed_cashback);
  const pending = toAmount(a.pending_cashback);
  const paid = toAmount(a.paid_cashback);
  const cashback = toAmount(a.total_cashback_earned) ?? toAmount(a.total_cashback);
  const rewards = toAmount(a.total_rewards_earned) ?? toAmount(a.total_rewards);
  const rewardsPendingAmt = toAmount(a.pending_rewards);
  const rewardsPaidAmt = toAmount(a.paid_rewards);
  // Confirmed rewards. Absent is only read as 0 when the account has no
  // rewards at all (lifetime total absent or 0); otherwise it is unknown.
  const rewardsConfirmedAmt =
    toAmount(a.confirmed_rewards) ?? (rewards === null || rewards === 0 ? 0 : null);
  const withdrawableKnown = confirmed !== null && rewardsConfirmedAmt !== null;
  const combinedNum = (confirmed ?? 0) + (rewardsConfirmedAmt ?? 0);
  const orDash = (v: number | null) => (v === null ? '—' : money(v));
  const rewardsPendingKnown = rewardsPendingAmt ?? (rewards === null || rewards === 0 ? 0 : null);
  const pendingTotal =
    pending === null || rewardsPendingKnown === null ? '—' : money(pending + rewardsPendingKnown);
  const rewardsPaidKnown = rewardsPaidAmt ?? (rewards === null || rewards === 0 ? 0 : null);
  const paidTotal = paid === null || rewardsPaidKnown === null ? '—' : money(paid + rewardsPaidKnown);
  const confirmedSplit = `Cashback ${orDash(confirmed)} + rewards ${orDash(rewardsConfirmedAmt)}`;
  // Derived total only when there's something to derive it from — a bare 0
  // made an all-empty response look like real data.
  const totalRaw = toAmount(a.total_earned);
  const total =
    totalRaw ??
    (confirmed !== null || pending !== null ? (confirmed ?? 0) + (pending ?? 0) : null);

  // Only values the API actually sent count; the computed fallback total
  // must not make an empty response look like "₹0 earned".
  const hasData = [confirmed, pending, cashback, rewards, totalRaw].some((x) => x !== null);

  return {
    totalEarnings: money(total ?? 0),
    cashbackValue: money(cashback ?? confirmed ?? 0),
    rewardsValue: money(rewards ?? 0),
    pendingTotal,
    paidTotal,
    confirmedCashback: orDash(confirmed),
    confirmedSplit,
    missing: { cashback: confirmed === null, rewards: rewardsConfirmedAmt === null },
    rewardsConfirmed: orDash(rewardsConfirmedAmt),
    rewardsPending: orDash(rewardsPendingAmt),
    rewardsPaid: orDash(rewardsPaidAmt),
    confirmed: money(confirmed ?? 0),
    pending: money(pending ?? 0),
    paid: money(paid ?? 0),
    // Withdrawable = confirmed cashback + confirmed rewards.
    combined: withdrawableKnown ? money(combinedNum) : '—',
    // Exact amounts (no rounding): ₹99.60 must not become a withdrawable 100.
    confirmedNum: confirmed ?? 0,
    rewardsNum: rewardsConfirmedAmt ?? 0,
    combinedNum,
    withdrawableKnown,
    hasData,
  };
}

export type { EarningsValues };
