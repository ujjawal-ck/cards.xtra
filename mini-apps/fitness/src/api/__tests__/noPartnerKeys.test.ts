/**
 * The app holds no CashKaro credential. Every call goes to the BFF: guest
 * CashKaro calls carry no Authorization and no x-api-key, and signup sends no
 * ip_address (the BFF adds the key, the site token and the IP).
 */
process.env.EXPO_PUBLIC_API_BASE_URL = 'https://bff.test';

const calls: { url: string; headers: Record<string, string> }[] = [];

beforeEach(() => {
  calls.length = 0;
  (globalThis as any).fetch = jest.fn(async (url: string, init: any = {}) => {
    const headers: Record<string, string> = {};
    const h = init.headers ?? {};
    if (typeof h.forEach === 'function') h.forEach((v: string, k: string) => (headers[k.toLowerCase()] = v));
    else for (const k of Object.keys(h)) headers[k.toLowerCase()] = String(h[k]);
    calls.push({ url: String(url), headers });
    const body = { data: { id: 'guid-1', attributes: { otp_expire_sec: 120 } } };
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/vnd.api+json' },
      text: async () => JSON.stringify(body),
      json: async () => body,
    };
  });
});

const load = () => {
  let ck: any;
  jest.isolateModules(() => {
    ck = require('../cashkaro');
  });
  return ck;
};

test('guest CashKaro call goes to the BFF with no key and no Authorization', async () => {
  const ck = load();
  await ck.loginOtp('9876543210');
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toMatch(/^https:\/\/bff\.test\/ck\/loginotp\?/);
  expect(calls[0].headers['x-api-key']).toBeUndefined();
  expect(calls[0].headers.authorization).toBeUndefined();
});

test('offers call goes to the BFF with no key and no Authorization', async () => {
  const ck = load();
  await ck.getOfferStore('muscleblaze-coupon-codes-perks');
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toMatch(/^https:\/\/bff\.test\/ck\/offers\/muscleblaze-coupon-codes-perks\?/);
  expect(calls[0].headers['x-api-key']).toBeUndefined();
  expect(calls[0].headers.authorization).toBeUndefined();
});

test('signup does not send ip_address (the BFF sets it) and makes no third-party IP lookup', async () => {
  const ck = load();
  let sent: any = null;
  (globalThis as any).fetch.mockImplementationOnce(async (url: string, init: any) => {
    calls.push({ url: String(url), headers: {} });
    sent = JSON.parse(init.body);
    const body = { data: { id: '1', attributes: { access_token: 'a', refresh_token: 'r' } } };
    return { ok: true, status: 201, headers: { get: () => 'application/json' }, text: async () => JSON.stringify(body), json: async () => body };
  });
  await ck
    .signup({ fullname: 'A', email: 'a@b.co', password: '', mobileNumber: '9876543210', otpGuid: 'g', otp: '123456', deviceId: 'd' })
    .catch(() => undefined);
  expect(sent?.data?.attributes?.mobile_number).toBe(9876543210);
  expect(sent.data.attributes).not.toHaveProperty('ip_address');
  expect(calls).toHaveLength(1);
  expect(calls.every((c) => c.url.startsWith('https://bff.test/ck/'))).toBe(true);
});
