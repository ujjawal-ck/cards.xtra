# GainKaro, powered by CashKaro

A fitness deals app for India: see which store pays cashback on your protein, creatine and vitamins, work out what your protein really costs per gram, check your tub the way the brand says, then shop through a CashKaro-tracked link and withdraw your cashback.

Expo SDK 54 · React Native 0.81 · TypeScript · Android first. It is a separate app that lives in `mini-apps/fitness/` of the Cards.xtra repo for now, so it can be lifted into its own repo later (`git subtree split --prefix=mini-apps/fitness`). Nothing here imports from outside this folder.

## What's in it

| Tab / screen | What it does | Data |
|---|---|---|
| **Home** | Fitness stores grouped into protein & supplements, vitamins & wellness and marketplaces, highest live rate first; brand row; the two tools | CashKaro mini-app API (live rates) |
| **Store page** | Live rate, rate rows, tracking and confirmation times, terms, FAQ, **Shop & Earn** | CashKaro store API; click-out via `src/lib/useClickOut.tsx` |
| **Where to buy [brand]** | The brand's sellers that pay cashback today, plus the brand's own authenticity check | Live rates + `src/data/catalog/brands.ts` (sourced, dated) |
| **Protein ₹ per gram** | Pick a product, type the price you see: ₹ per gram of protein "per label claim", ₹ per scoop, estimated cashback per store | `src/data/catalog/products.ts` (label facts with source URL) + the user's price. No stored prices |
| **Check your tub** | Each brand's own published check; we never say a product is fake | `src/data/catalog/brands.ts` |
| **Earnings / Withdraw / Orders / Missing cashback / Profile** | Same as Cards.xtra | CashKaro API |

Login is optional (phone + OTP). Guests can browse; Shop & Earn asks them to log in so the cashback is tracked.

## Run it

```bash
cd mini-apps/fitness
npm install
cp .env.example .env      # set EXPO_PUBLIC_API_BASE_URL to the BFF
npx expo run:android      # development build on a connected phone
```

The app holds no CashKaro key. Every call goes to the GainKaro BFF in `bff/`, which adds the key, the site token and the signup IP. Run it locally with `cd bff && npm run dev` (http://127.0.0.1:8787; put the key in `bff/.env.local`, see `bff/.env.example`), then `adb reverse tcp:8787 tcp:8787` for a phone on USB. See `bff/README.md`.

Shareable APK (Windows, from `mini-apps/fitness`):

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# → android/app/build/outputs/apk/release/app-release.apk
```

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit and contract-fixture tests |

## Rules

Same as Cards.xtra (see `CLAUDE.md` in this folder): tokens only, one attributed click-out path, no fake data, exact money. Brand colour is violet (`colors.action.primary`), cashback is green (`colors.cashback`); both are semantic mappings in `src/tokens/colors.ts` awaiting design sign-off.

## Not in this version yet

- Firebase (analytics to GA4, Crashlytics, Remote Config, push): needs this app's own Firebase project. Events go to the console sink until then.
- Gym equipment and activewear stores: the CashKaro mini-app API doesn't list any today.
- Sale alerts, share cards, price history. See `docs/PLAN.md`.
