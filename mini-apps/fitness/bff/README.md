# GainKaro BFF

A thin server between the GainKaro (fitness) app and the CashKaro mini apps API. The app holds no CashKaro key; this server adds it.

Adapted from the Cards.xtra BFF (`bff/` on branch `Anmol--changes`, see the "Cards.xtra BFF Handover" page). GainKaro calls only CashKaro, so the BankKaro half is removed.

| App calls | Server forwards to | Server adds |
|---|---|---|
| `/ck/<path>` | `CK_BASE_URL/<path>` (CashKaro mini apps) | `x-api-key`, `x-chkr-app-version`; the site token when the app sends no `Authorization` |
| `/health` | - | Config check, no values |

No database and no dependencies: plain Node (ESM), `fetch`, Web `Request`/`Response`.

## Rules
- Only the 24 routes in `src/routes.js` are forwarded (the calls the app makes). Everything else returns 404. `/token` is never exposed.
- A user token from the app (`Authorization: Bearer ...`) is forwarded unchanged. A 401 goes back to the app, which refreshes and retries.
- Guest calls get the server's cached site token. On a token 401 it re-mints once and retries. A business 401 (wrong OTP) is never retried, so no OTP is sent twice.
- The server sets `ip_address` on `/signupV1` from `x-forwarded-for`, so the app no longer calls ipify.
- OTP routes (`loginotp`, `signupotp`, `users/sendotp`): 30 per IP and 5 per mobile number per 10 minutes, in memory per instance. Move to a shared store before launch.
- Request bodies over 4.4 MB return 413 (Vercel limit 4.5 MB). Responses stream.
- Errors are JSON:API shaped: `{ errors: [{ status, code, title, detail }] }`. Codes: `NOT_FOUND`, `NOT_CONFIGURED`, `PAYLOAD_TOO_LARGE`, `RATE_LIMITED`, `UPSTREAM_AUTH`, `UPSTREAM_TIMEOUT`, `UPSTREAM_ERROR`.
- Logs hold method, route, status and time only. Never bodies or tokens.

## Environment (server only)
See `.env.example`: `CK_BASE_URL`, `CK_API_KEY` (required), `CK_APP_VERSION` (4.9 for ckminapps.com), optional `CK_BASIC_USER` / `CK_BASIC_PASS`, `SIGNUP_PASSWORD`.

## Run locally
1. Copy `.env.example` to `.env.local` and fill in the key. The file is git-ignored.
2. `npm run dev`. The server listens on `http://127.0.0.1:8787`.
3. Android emulator: set the app's `EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8787`. USB phone: run `adb reverse tcp:8787 tcp:8787` and use `http://127.0.0.1:8787`. Restart Expo with `--clear`.

## Test
`npm test` (Node built-in test runner, 21 tests).

## Deploy (Vercel)
- Create a Vercel project with Root Directory set to this folder. Region `bom1` and max duration 60 s come from `vercel.json`.
- Add `CK_API_KEY`, `CK_APP_VERSION` and `CK_BASE_URL` as sensitive environment variables. Use a company Vercel team, not a personal one.
- Open `<deployment>/health` and check `ck: true`.
- Point the app at the deployment with `EXPO_PUBLIC_API_BASE_URL`.

## Known gaps before launch
- The OTP rate limit is in memory per instance. Move it to Vercel KV or Upstash.
- GainKaro uses the Cards.xtra CashKaro key today. Ask CashKaro for a key of its own.
- `offers/category/miniapp` returns 400 "Invalid Category" on prod, so the app's Offers strip falls back to `/offers/categories`.
