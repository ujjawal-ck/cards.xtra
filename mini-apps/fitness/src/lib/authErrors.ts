/**
 * authErrors.ts — OTP and login errors in plain words (P1-11, spec §3.12).
 * Never shows raw server text or "Request failed (400)".
 *
 *   wrong   → "That OTP isn't right. Check the SMS and try again." (boxes clear)
 *   expired → "This OTP has expired. Tap Resend."
 *   rate    → "Too many tries" / "Too many tries. Wait 10 minutes." (inputs off)
 *   network → "… Network error. Check your connection and try again."
 *   timeout → "Request timed out. Check your connection and try again."
 */
import { isApiError } from '../api/http/errors';

export type AuthStep = 'send' | 'resend' | 'verify';
export type AuthErrorKind = 'wrong' | 'expired' | 'rate' | 'network' | 'other';

export interface AuthErrorCopy {
  kind: AuthErrorKind;
  /** Title for an inline message; absent for the short line under the OTP boxes. */
  title?: string;
  message: string;
}

const TITLES: Record<AuthStep, string> = {
  send: 'Couldn’t send OTP',
  resend: 'Couldn’t resend OTP',
  verify: 'Couldn’t verify OTP',
};

const FALLBACK: Record<AuthStep, string> = {
  send: 'Couldn’t send the OTP. Try again.',
  resend: 'Couldn’t resend the OTP. Try again.',
  verify: 'Something went wrong. Request a new OTP.',
};

export function describeAuthError(e: unknown, step: AuthStep): AuthErrorCopy {
  if (!isApiError(e)) return { kind: 'other', title: TITLES[step], message: FALLBACK[step] };
  const text = `${e.message ?? ''} ${e.errors?.map((x) => `${x.title ?? ''} ${x.detail ?? ''}`).join(' ') ?? ''}`;

  if (e.status === 429 || /too many|limit exceeded|try (again )?after|maximum attempts/i.test(text)) {
    return { kind: 'rate', title: 'Too many tries', message: 'Too many tries. Wait 10 minutes.' };
  }
  if (e.kind === 'timeout') {
    return { kind: 'network', title: TITLES[step], message: 'Request timed out. Check your connection and try again.' };
  }
  if (e.kind === 'network' || e.status === 0) {
    return { kind: 'network', title: TITLES[step], message: 'Network error. Check your connection and try again.' };
  }
  if (step === 'verify') {
    if (/expire/i.test(text)) return { kind: 'expired', message: 'This OTP has expired. Tap Resend.' };
    // 7002 = "Wrong OTP" (CashKaro), and any other 4xx on verify.
    if (e.hasCode(7002) || /wrong|invalid|incorrect|otp/i.test(text) || (e.status >= 400 && e.status < 500)) {
      return { kind: 'wrong', message: 'That OTP isn’t right. Check the SMS and try again.' };
    }
  }
  return { kind: 'other', title: TITLES[step], message: FALLBACK[step] };
}
