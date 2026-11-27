/** P1-11: login and OTP errors in plain words, never server text. */
import { ApiError } from '../../api/http/errors';
import { describeAuthError } from '../authErrors';

const http = (status: number, message: string, code?: string) =>
  new ApiError(message, status, code ? { errors: [{ code, title: message }] } : { errors: [{ title: message }] }, { kind: 'http' });

test('wrong OTP clears the boxes with our own words', () => {
  const c = describeAuthError(http(400, 'Wrong OTP', '7002'), 'verify');
  expect(c).toEqual({ kind: 'wrong', message: 'That OTP isn’t right. Check the SMS and try again.' });
});

test('expired and rate-limited read differently from wrong', () => {
  expect(describeAuthError(http(400, 'OTP has expired'), 'verify').kind).toBe('expired');
  const rate = describeAuthError(http(429, 'Too many requests'), 'send');
  expect(rate).toEqual({ kind: 'rate', title: 'Too many tries', message: 'Too many tries. Wait 10 minutes.' });
});

test('network and timeout never blame the OTP', () => {
  expect(describeAuthError(new ApiError('x', 0, undefined, { kind: 'network' }), 'verify')).toEqual({
    kind: 'network',
    title: 'Couldn’t verify OTP',
    message: 'Network error. Check your connection and try again.',
  });
  expect(describeAuthError(new ApiError('x', 0, undefined, { kind: 'timeout' }), 'send').message).toBe(
    'Request timed out. Check your connection and try again.',
  );
});

test('anything else is a calm fallback, never "Request failed (400)"', () => {
  const c = describeAuthError(http(500, 'Request failed (500)'), 'send');
  expect(c.message).toBe('Couldn’t send the OTP. Try again.');
  expect(describeAuthError(new Error('boom'), 'resend').message).toBe('Couldn’t resend the OTP. Try again.');
});
