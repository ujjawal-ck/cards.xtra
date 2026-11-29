/**
 * homeStatus.ts — the ONE thing Home says to a signed-in user about their
 * money, picked by priority from data we already read: orders, confirmed
 * earnings and the local click-out log. Pure and unit-tested. Nothing here
 * promises money or a date: wording is "tracked", "watching", "confirmed".
 *
 * Priority (highest first):
 *   1 delayed       an order the store marked late
 *   2 withdraw      confirmed money at or above the withdrawal minimum
 *   3 near          confirmed money below the minimum, but some (progress)
 *   4 tracked       pending orders exist
 *   5 waiting       a store visit in the last 3 days with no order from it yet
 *   null            nothing worth saying (Home shows no card)
 */
import type { OrderListRow } from '../api/ordersMapper';
import type { ClickOutVisit } from './clickOutStore';
import { formatINR } from './money';

export type HomeStatusKind = 'delayed' | 'withdraw' | 'near' | 'tracked' | 'waiting';

export interface HomeStatus {
  kind: HomeStatusKind;
  title: string;
  body: string;
  /** Where the card's action goes. */
  action: 'earnings' | 'orders' | 'store';
  actionLabel: string;
  /** For action 'store'. */
  storeSlug?: string;
}

export interface HomeStatusInput {
  orders: OrderListRow[];
  /** Confirmed cashback + confirmed rewards, in rupees; null when unknown. */
  confirmed: number | null;
  minimum: number;
  visits: ClickOutVisit[];
  now?: number;
}

const DAY = 24 * 60 * 60 * 1000;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

export function homeStatus({ orders, confirmed, minimum, visits, now = Date.now() }: HomeStatusInput): HomeStatus | null {
  const delayed = orders.find((o) => o.status === 'delayed');
  if (delayed) {
    const store = delayed.merchantName || 'A store';
    return {
      kind: 'delayed',
      title: `${store} is taking longer to confirm`,
      body: 'The store marked this order as late. Your tracked order is still there; nothing has been cancelled.',
      action: 'orders',
      actionLabel: 'See the order',
    };
  }
  if (confirmed !== null && confirmed > 0 && minimum > 0 && confirmed >= minimum) {
    return {
      kind: 'withdraw',
      title: `${formatINR(confirmed)} is ready to withdraw`,
      body: 'This is confirmed money, not an estimate.',
      action: 'earnings',
      actionLabel: 'Withdraw',
    };
  }
  if (confirmed !== null && confirmed > 0 && minimum > 0) {
    return {
      kind: 'near',
      title: `${formatINR(Math.max(0, minimum - confirmed))} more to withdraw`,
      body: `${formatINR(confirmed)} confirmed so far. Only confirmed money counts toward ${formatINR(minimum)}.`,
      action: 'earnings',
      actionLabel: 'See your wallet',
    };
  }
  const pending = orders.filter((o) => o.status === 'pending' || o.status === 'requested');
  if (pending.length > 0) {
    return {
      kind: 'tracked',
      title: pending.length === 1 ? 'Your order is tracked' : `${pending.length} orders are tracked`,
      body: 'Cashback shows as pending until the store confirms it. We will not call it yours before that.',
      action: 'orders',
      actionLabel: 'See pending',
    };
  }
  const stores = new Set(orders.map((o) => norm(o.merchantName)));
  const recent = visits.find((v) => now - v.at < 3 * DAY && !stores.has(norm(v.name)));
  if (recent) {
    return {
      kind: 'waiting',
      title: `We are watching for your ${recent.name} order`,
      body: 'Orders usually show within minutes to a few hours. If none appears, you can file a missing-cashback claim.',
      action: 'store',
      actionLabel: `Back to ${recent.name}`,
      storeSlug: recent.slug,
    };
  }
  return null;
}
