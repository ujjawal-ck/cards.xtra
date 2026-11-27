/**
 * support.ts — emails to CashKaro support, prefilled so help is faster
 * (spec §3.9, P2-07), and the account-deletion request (P0-07).
 *
 * Deletion (user decision, 27 Nov 2026): there is no delete API, so the
 * request goes to CashKaro support. `requestAccountDeletion` is the single
 * place to swap in an API call later; today it opens the user's email app
 * with the request written, and reports whether the email app opened.
 */
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { SUPPORT_EMAIL } from '../config/support';
import { tryOpenUrl } from './openUrl';

function appVersion(): string {
  return Constants.expoConfig?.version ?? 'unknown';
}

function deviceLines(): string {
  return `App: GainKaro ${appVersion()}\nAndroid: ${String(Platform.Version)}`;
}

export function supportMailto(subject: string, body: string): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** "Email us" from Get help / Profile; `orderId` when it's about an order. */
export async function emailSupport(opts: { orderId?: string; problem?: string; maskedPhone?: string } = {}): Promise<boolean> {
  const subject = opts.orderId ? `GainKaro help: order ${opts.orderId}` : 'GainKaro help';
  const body = [
    'Tell us what happened:',
    '',
    '',
    '---',
    opts.problem ? `Problem: ${opts.problem}` : '',
    opts.orderId ? `Order ID: ${opts.orderId}` : '',
    opts.maskedPhone ? `Account: ${opts.maskedPhone}` : '',
    deviceLines(),
  ]
    .filter((l) => l !== '')
    .join('\n');
  return tryOpenUrl(supportMailto(subject, body));
}

/** Deletion request (see header). Resolves true when the request was handed off. */
export async function requestAccountDeletion(maskedPhone?: string): Promise<boolean> {
  const body = [
    'Please delete my CashKaro account (signed up through the GainKaro app).',
    'I understand my order history, missing cashback claims and any cashback balance will be lost.',
    '',
    '---',
    maskedPhone ? `Account: ${maskedPhone}` : '',
    deviceLines(),
  ]
    .filter((l) => l !== '')
    .join('\n');
  return tryOpenUrl(supportMailto('Delete my CashKaro account', body));
}
