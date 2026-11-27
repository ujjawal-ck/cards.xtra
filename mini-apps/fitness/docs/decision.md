# Decisions — GainKaro

Newest first. Each entry: what we decided, and why.

## F12. Lighter Android shadows, pressed buttons, one cashback pill (27 Nov 2026)
From the UI/UX design review: Android drew `elevation` equal to the Figma blur (8–16), which reads as heavy grey halos; elevation now maps blur 2/8/16/24/32 → 1/2/3/4/6. Buttons scale to 0.97 and darken while pressed, and labels may wrap to two lines at 130 % font (minHeight, not height). Every cashback pill is peach (`cashback.subtle`) with Saffron 700 text; mint stays for "Authenticity check". Every empty/error/offline state shows its illustration. Links stay Saffron 700 (the user asked for Saffron links rather than blue), so the reviewer's "make section links Cobalt" item was not applied.

## F11. Delete account is a request to CashKaro support, by email (27 Nov 2026)
Play requires an in-app deletion path (PM P0-07) and CashKaro has no delete endpoint. The user chose "request via support". Profile → Delete account → a destructive confirm that says what is lost (history, claims, the confirmed + pending balance) → the phone's email app opens with the request to the support inbox written → "Send the email to finish" → logged out. The app never claims the request was sent, since it can't see the email go. `lib/support.ts` `requestAccountDeletion` is the one place to swap in an API call when CashKaro adds one. **Needs from CashKaro:** the deletion timeframe and whether a ticket API exists (spec §5.2).

## F10. Home is product-first, built to the Figma file (27 Nov 2026)
The user reviewed the store-directory Home on a Pixel 7 Pro and rejected it. Home now follows Figma `o8xUCUVFEovY4X9hNxTAkc` frame home/default (39:2) and the spec `gainkaro-figma-vs-app.md` §3.1: Saffron masthead with a hero image, search, "How cashback works" for guests, earnings strip for signed-in users, Shop by category, Popular protein and Creatine from the catalogue, tools, brands. Rules kept from the PM review: no prices (₹ per gram only after the user types a price), cashback lines only from live rates at the supplement rate, never "No stores" or ₹0 while loading or offline. Category chips show only categories that have products (Pre-workout and Omega-3 are drawn but the catalogue has none yet).

## F9. Saffron primary with dark labels; reverses F5 (27 Nov 2026)
The final design is Saffron `#ff6d1d` (`colors.action.primary.default`). White on Saffron is 2.8:1 and fails WCAG AA, so labels and icons on Saffron fills use `#262626` (`action.primary.text`, `icon.onPrimary`, 5.4:1), and Saffron-coloured text on light surfaces uses Saffron 700 `#b84507` (`action.tertiary.text`, new `cashback.text`, 5.4:1). `cashback.default` is for fills only. Cobalt stays for tile CTAs and links. New tokens: `colors.scrim` (black 60 %), `gradients.heroFade`, `gradients.bottomBarFade`, `layout.bottomNavInset`.

## F8. The CashKaro key lives in a BFF, not the app (27 Nov 2026)
Anything in an `EXPO_PUBLIC_*` value is compiled into the APK and can be read out of it. The app now calls the GainKaro BFF (`bff/`, a CashKaro-only copy of the Cards.xtra BFF) at `EXPO_PUBLIC_API_BASE_URL/ck/*`; the BFF allows only the routes the app uses and adds the x-api-key, the site token (`GET /token`) and the signup `ip_address`. The app no longer mints `/token` or calls ipify. `src/api/__tests__/noPartnerKeys.test.ts` guards it. **Needs:** the BFF deployed (Vercel) and its URL in the release build's `.env`.

## F7. Firebase waits for the app's own project (27 Nov 2026)
Analytics, Crashlytics, Remote Config and push are not installed in v0.1. The Cards.xtra Firebase project is registered for `com.cardsextra.miniapp`, and a build with a mismatched `google-services.json` fails. Events go through the same `analytics.track()` facade and print to the console sink, so adding GA4 later is one sink, not a rewrite. **Needs:** a Firebase project (dev + prod) for `com.cashkaro.fitness`.

## F6. Package id `com.cashkaro.fitness`, display name "GainKaro" (27 Nov 2026)
The package id is permanent after the first Play upload, the brand name isn't final. A neutral id lets the name change without a new app listing. "GainKaro" is the war room's working name (`docs/PLAN.md` §1); needs CashKaro's sign-off on "Karo".

## F5. Violet brand, green cashback (27 Nov 2026)
New app, new identity: primary action violet (`violet[500]` #6F3AD8, white text passes contrast), cashback amounts green (`fern[600]`). Only the semantic layer in `src/tokens/colors.ts` changed; components are the Cards.xtra ones. Pending the founder's design sign-off.

## F4. No stored prices; the user types the price (27 Nov 2026)
The CashKaro API has no product prices, and a price we typed in would go stale and break the no-fake-data rule. The calculator uses label facts (pack size, scoop size, protein or creatine per scoop) copied from each brand's page with a source URL and date, and the price the user sees. Every figure says "per label claim". Cashback estimates round down and only use a live CashKaro rate.

## F3. "Check your tub" relays the brand's own check, never a verdict (27 Nov 2026)
We don't test products. Each brand page lists the steps the brand itself publishes (scratch codes, verification sites), with source and date. Brands with nothing published say so.

## F2. Fitness stores come from the live `health-beauty` category (27 Nov 2026)
Probing production on 27 Nov 2026: the mini-app API's `miniapp` category returns 400, but `health-beauty` returns 38 stores, including MuscleBlaze (7%), Nutrabay (9%), Hyugalife (9%), HealthKart (2%), MuscleTech (4.5%), HK Vitals, TrueBasics, Fuel One and Nutriburst, each with a working `tracking.cklbls.com` cashback link. Their store pages work under the `…-perks` slugs (the bare `muscleblaze` slug returns 400). `src/data/fitnessStores.ts` lists which of these are fitness stores; rates and links are always read live. Flipkart and Amazon come from their store pages; a store at 0% (Amazon today) is hidden.

## F1. Separate app inside `mini-apps/fitness/`, copied from Cards.xtra (27 Nov 2026)
Fastest route to a working app on the same backend: copy the Cards.xtra network layer, auth, earnings, withdraw, orders and missing-cashback code; remove cards, BankKaro, the cashback-guard native module, Lottie/Rive/video and the placeholder account flows (edit contact, delete account). The folder has its own package.json, lockfile and CI, and imports nothing from outside, so it can move to its own repo with `git subtree split`.
