# 01 — Architecture and build plan

Role: Senior Software Engineer / Architect. Written 27 Nov 2026.
Read with: `00-research-and-personas.md`. Persona names (Aarav, Kabir, Neha, Ishita, Vikram, Sameer) are from that file.

How to read this: decisions are stated as positions. **Assumption** marks something I believe but have not checked. **Ask CK** marks something only the CashKaro team can answer.

---

## 1. My positions (the short version)

1. **Week 1 starts with a 2-day API check, and it decides whether we go ahead.** On production, the store list returns 0 stores, the store page returns `400` (code 10001), and the click-out tracking host is not set (`EXPO_PUBLIC_CK_TRACKING_HOST` is empty for prod in `src/config/env.ts`). Without live store rates and a tracked link there is nothing to sell. If CashKaro can't map fitness stores to the mini-app by day 5, we stop and do not start the UI.
2. **We copy code into the new app instead of sharing it.** The network layer, login, click-out, earnings, withdraw and analytics move over as copies, and each copied file records which Cards.xtra commit it came from (`7fd1e52`). Two copies can drift apart, and that is the cost. In return the fitness app lifts into its own repo with one `git subtree split` and nothing to untangle.
3. **The new tokens keep the same names as Cards.xtra, with new values.** `colors.action.primary.default` stays `colors.action.primary.default`; only the hex changes. Every copied button, sheet and screen then takes on the new brand without code changes, and the founder controls the whole look from one folder.
4. **Price-per-gram is built only from data a person checked, and it always shows its date.** Label facts (protein per scoop, scoops per tub) change rarely and are checked once against the brand's label. Prices change daily: the founder checks them every week and each one shows "₹4,199 on MuscleBlaze, checked 2 days ago". A price older than 7 days hides itself automatically. There is no scraping. Aarav can also type the price he sees and get his own ₹/g, which needs no stored data at all.
5. **No user data goes into Firestore at MVP.** The app only reads one published catalog document. Price alerts use FCM topics (the phone subscribes to `pd_<productId>`; we never store who did). Restock reminders are scheduled on the phone. The result: no Firebase login, no database security holes, almost nothing for the privacy policy to declare, and we stay inside the free Firebase plan.
6. **The founder publishes from a script on their laptop; no server is needed.** The founder edits a spreadsheet file in the repo. `npm run catalog:publish` checks every row, writes the catalog to Firestore, finds price drops against last week, and asks "Send 3 price-drop alerts? y/n" before sending them through FCM. We don't need Cloud Functions, so we don't need the paid Blaze plan.
7. **Publish under CashKaro's organisation Play Console account.** Google makes new *personal* developer accounts run a closed test with at least 12 testers for 14 days before going live. Organisation accounts skip that rule. On a personal account that test eats half the 4-week plan.

---

## 2. What Cards.xtra already gives us (what I found in the code)

| Piece | File(s) | State | Verdict |
|---|---|---|---|
| One HTTP client: timeouts, retries only for safe calls, request ids, error shapes | `src/api/http/client.ts`, `errors.ts`, `tokenManager.ts`, `monitor.ts`, `report.ts` | Solid, has tests | **Copy as is** |
| CashKaro API calls (login/signup OTP, profile, earnings, orders, offers, store page, logout) | `src/api/cashkaro.ts` (432 lines) | Solid; contains card-only bits | **Copy, remove** `getCardRateStores`, `cardTrackingUrl`, `CARD_RATE_CATEGORY` |
| Withdraw (UPI / Amazon / Flipkart) | `src/api/payments.ts`, `src/query/usePaymentInfo.ts`, `src/screens/withdraw/*`, `WithdrawScreen.tsx` | Working on prod | **Copy** |
| Missing cashback (15 screens) | `src/api/missingCashback*.ts`, `src/query/useMissingCashback.ts`, `src/screens/MissingCashback*.tsx` | Working | **Copy in week 4** (see section 9) |
| Session storage, auth state, guest mode | `src/auth/AuthContext.tsx`, `tokenStore.ts` | Solid | **Copy** |
| Click-out | `src/lib/useClickOut.tsx` + `src/lib/clickOut.ts` + `openUrl.ts` | This is the one attributed path (D13) | **Copy**, add the web-only warning (section 6) |
| A second, older click-out hook | `src/query/useTrackedClickout.ts` | **No screen uses it.** It also behaves differently: it opens an *unattributed* link when the user id is missing, which D13 forbids | **Leave behind.** Cards.xtra should delete it too, so nobody wires it up by mistake |
| Analytics (GA4 + Crashlytics sinks, PII guard, event list) | `src/analytics/*` | Solid, has a guard test | **Copy**, new event list (section 8) |
| A/B flags on Remote Config | `src/experiments/index.ts` | Solid pattern: safe defaults, read once per session | **Copy**, new flags (section 5) |
| Response checks with zod | `src/api/schemas/*` | Solid | **Copy**, remove BankKaro schemas |
| Money formatting | `src/lib/money.ts` | Exact amounts | **Copy** |
| Card catalog, eligibility, BankKaro | `src/api/bankkaro.ts`, `cardMapper.ts`, `cardBenefitsMapper.ts`, `cardRates.ts`, `eligibility.ts`, `useCards.ts`, `useCardBenefits.ts`, all `Card*` / `Eligib*` organisms, `StoreBestCards.tsx` | Card-only | **Leave behind** |
| "Activate cashback" bubble over shopping apps | `modules/cashback-guard` (native Android module, needs Usage Access permission) | Works, but a heavy permission and a Play review risk | **Leave behind for MVP.** Possible v2: warn when someone opens the MuscleBlaze *app* after a click-out, since app orders don't earn |
| Fake account flows (Delete account, Edit contact) | `DeleteAccount*.tsx`, `EditContact*.tsx` | Placeholders, no API (memory note, 24 Nov) | **Do not copy.** See the Play account-deletion item in section 10 |

**Problem to fix before writing a single file:** the root `tsconfig.json` only excludes `node_modules` and `stories`. As soon as `mini-apps/fitness/` contains TypeScript, Cards.xtra's `npm run typecheck` will try to check it, fail on packages only the fitness app installs, and **turn Cards.xtra CI red**. First commit: add `"mini-apps"` to the root `exclude`. (Root Jest only looks in `src/`, so tests are fine.)

---

## 3. Exactly what to copy

Copied files keep their names and paths, so a later `diff` against Cards.xtra is easy. `docs/provenance.md` in the fitness app lists every copied file and the source commit.

**Copy unchanged**
- `src/api/http/*` and its `__tests__`
- `src/api/client.ts`, `src/api/types.ts`, `src/api/schemas/validate.ts`
- `src/api/payments.ts`, `earningsMapper.ts`, `ordersMapper.ts`, `missingCashback.ts`, `missingCashbackMapper.ts`
- `src/auth/*`
- `src/lib/`: `clickOut.ts`, `useClickOut.tsx`, `openUrl.ts`, `money.ts`, `redact.ts`, `network.ts`, `phone.ts`, `mask.ts`, `haptics.ts`, `nameInitials.ts`, `useKeyboardInset.ts`
- `src/query/`: `queryClient.ts`, `keys.ts`, `useProfile.ts`, `useEarnings.ts`, `useOrders.ts`, `useOrderDetail.ts`, `usePaymentInfo.ts`, `useMissingCashback.ts`, `useRefetchOnFocus.ts`, `mutations/`
- `src/analytics/analytics.ts`, `ga4Sink.ts`, `crashlyticsSink.ts`, `index.ts`, the guard test
- `src/experiments/index.ts` (flags replaced)
- `src/navigation/FocusAwareStatusBar.tsx`, `SheetBackHandler.tsx`, `floatingNav.ts`
- Atoms: all except `DateSelection`, `MonthSelector` (copy those in week 4 with missing cashback)
- Molecules: `ListRow`, `SearchBar`, `Toast`, `InlineMessage`, `OfflineBanner`, `StripAlert`, `TabPrimary`, `TabsSecondary`, `Accordion`, `Choice`, `FilterRow`, `BrandLogo`, `PartnerCard`, `DiscBulletList`, `Tooltip`, `TermsAndConditions`, `AmountActionRow`, `TrackMoreBanner`
- Organisms: `ScreenState`, `BottomSheet*`, `BottomNav`, `Header`, `Masthead*`, `Footer*`, `Grid`, `GuestPrompt`, `LoginSheet`, `EarnLoginSheet`, `LogoutConfirmSheet`, `EarningStatusSheet`, `EarningsBreakupSheet`, `CashbackNotConfirmedSheet`, `PaymentProcessingSheet`, `HowItWorksSheet`, `ProcessSteps`, `Timeline`, `OrderCard`, `OrderRow`, `Store*` (except `StoreBestCards`), `ShareSheet`, `SearchTopSheet`, `StaggeredEntrance`
- Screens: `Splash`, `Onboarding`, `Login`, `Otp`, `NameInput`, `Earnings`, `Withdraw` + `withdraw/`, `OrdersList`, `OrdersDetail`, `Profile`, `AccountSettings` (without the fake rows), `GetHelp`, `PrivacyPolicy` (new text)

**Copy and change**
- `src/config/env.ts`: remove the whole BankKaro block (`BK`, `bk:` config, BK checks in `configProblems`). Keep `x-chkr-app-version: 4.9` for prod.
- `src/api/cashkaro.ts`: remove the card functions listed above.
- `src/api/offersMapper.ts` + `src/query/useOffers.ts`: replace "all categories" with "the stores on our fitness list" (section 4).
- `src/api/schemas/index.ts`: remove BankKaro schemas; add the catalog schema.
- `src/analytics/events.ts`: new list (section 8).
- `src/tokens/*`: same names, new values (position 3). Remove `gradients.ts` entries that only cards use.

**Leave behind** everything in the "Leave behind" rows above, plus `HomeScreen`, `HomeHeader`, `HomeSkeleton`, `HeroVideo`, `FilterTransitionOverlay` (Rive), `OffersBrandAmazon`, `FoundationCheck`, `ReviewUs`/`WriteReview` (reviews were fake, D14), `ProfilePaymentHistory*` (hidden, D4), `stories/`.

**Leave out these packages** to keep the APK small (Cards.xtra is 97 MB, an open decision): `rive-react-native`, `lottie-react-native`, `@lottiefiles/dotlottie-react`, `expo-video`, `react-native-confetti-cannon`, `expo-sensors`, `react-native-web`.
**Add:** `@react-native-firebase/firestore`, `@react-native-firebase/messaging`, `expo-notifications` (only for on-phone restock reminders and the notification permission prompt; **Assumption:** it coexists with RNFirebase messaging when we let RNFirebase own remote messages; checked on a device in week 3).

---

## 4. Folder structure

```
mini-apps/fitness/                  ← a complete Expo app; nothing here imports from ../../
  App.js                            ← line 1: import 'react-native-gesture-handler';
  app.config.ts                     ← package id, name, Firebase files read from env (section 7)
  eas.json, babel.config.js (reanimated plugin last), metro.config.js, tsconfig.json, jest.config.js
  package.json, package-lock.json   ← its own; own node_modules
  .env.example                      ← CK key, stage, tracking host (no BankKaro)
  CLAUDE.md                         ← copy of the Cards.xtra rules, adapted
  README.md
  ci/github-ci.yml                  ← ready-to-move CI file for the future repo
  catalog/                          ← THE FOUNDER'S DATA (source of truth, in git)
    products.csv                    ← label facts, one row per product+size
    prices.csv                      ← one row per product × store price check
    stores.csv                      ← our fitness store list → CK store slugs/ids
    verify-guides.csv               ← how to check each brand is genuine
    stacks.csv                      ← "commonly bought together" lists
  tools/
    publish-catalog.ts              ← checks CSVs, writes Firestore, offers price-drop alerts
    probe-api.ts                    ← week-1 production API check (read-only GETs)
  docs/
    war-room/                       ← this planning
    decision.md, provenance.md, catalog-howto.md (founder's weekly routine)
  src/
    tokens/  atoms/  molecules/  organisms/  screens/  navigation/
    api/        http/, cashkaro.ts, payments.ts, missingCashback.ts, schemas/, mappers
    catalog/    the Firestore catalog: types, zod schema, loader, pure maths
      pricing.ts        ← ₹/g, price after cashback, staleness, "suspiciously cheap" check
      restock.ts        ← run-out date from tub size and scoops per day
    alerts/     FCM topic subscribe/unsubscribe, permission prompt, notification tap routing
    query/      React Query hooks (useCatalog, useFitnessStores, …)
    auth/  analytics/  experiments/  lib/  config/  assets/
```

**Making it liftable.** There are three rules, each enforced by a check:
1. **No imports from outside the folder.** A Jest test reads every file in `src/` and `tools/` and fails if any import starts with `../../../` past the app root or names a Cards.xtra path.
2. **No borrowing the parent repo's packages.** Node looks in parent folders for packages, so a missing package can quietly resolve from Cards.xtra's `node_modules` and work, then break after the lift. Fix: in `metro.config.js` set `resolver.disableHierarchicalLookup = true` and point `nodeModulesPaths` at the app's own `node_modules`; set Jest `roots` and `modulePaths` to match.
3. **CI on its own.** A new workflow `.github/workflows/fitness-ci.yml` at the repo root runs only when `mini-apps/fitness/**` changes, with `working-directory: mini-apps/fitness`: `npm ci`, `npm run typecheck`, `npm test`, `npm run catalog:check`. When we lift, `ci/github-ci.yml` becomes the new repo's workflow.

**The lift itself:** `git subtree split --prefix=mini-apps/fitness -b fitness-standalone`, push that branch to the new repo. History is kept. Then delete `mini-apps/fitness` here.

---

## 5. Data: what comes from where

| Data | Source | Why |
|---|---|---|
| Store list, cashback rate, rate rows, coupons, "tracks in X hours", "confirms in ~X days", app-orders-track flag, tracked `cashback_url` | **CashKaro API, live** (endpoints #14 and #16 in `docs/api-reference.md`) | Rates change; never copy them into our data |
| Which CK stores count as "fitness" | `catalog/stores.csv` → Firestore (a list of CK slugs and ids) | The API has no fitness category on prod today. Once CK creates one, this becomes a fallback |
| Product label facts | `catalog/products.csv`, checked by the founder against the brand's label or site, with a source link and date | The CK API has no product data |
| Product prices | `catalog/prices.csv`, checked by hand weekly, with a date | Same. No scraping (terms-of-service risk, researcher's Q4) |
| Earnings, orders, withdraw, missing cashback | CashKaro API | As in Cards.xtra |
| Verify-genuine guides | `catalog/verify-guides.csv` (brand's own check, e.g. ON TRU Seal → authenticateon.in) | Brand-run checks only. We never say "fake" or "genuine" |
| Stacks | `catalog/stacks.csv` | Worded "commonly bought together", no health claims (ASCI/FSSAI, researcher §6) |

### 5.1 Where price-per-gram data REALLY comes from

The honest answer: a person checks it. There is no other source we can use today.

- **Label facts** (stable): pack size in grams, serving size in grams, protein per serving in grams, servings per pack, type (concentrate / isolate / blend / plant / creatine / …), veg, lactose-free. The founder copies them from the brand's product page or the photo of a label, and records the URL and date. About 2 minutes per product. **30 products is about 1 hour, once.**
- **Prices** (volatile): for each product, the price on 2–3 stores (brand site, HealthKart or Nutrabay, Amazon or Flipkart). That's 30 × ~3 = ~90 checks at ~30 seconds each, **about 45 minutes a week** (Assumption: depends on how fast pages load). Each price stores: store, product URL, price in paise, MRP in paise, checked date.
- **What the app does with them:**
  - ₹/g protein = price ÷ (servings × protein per serving), computed in the app, never stored. Integer paise all the way, rounded only for display.
  - Each price shows "checked N days ago". Older than `price_max_age_days` (default 7) → the price hides and the card says "Price not checked recently. See it on the store." Never a stale number pretending to be current.
  - **"Price after cashback" only where the rate is clear.** MuscleBlaze pays one flat rate, so we can show it. Nutrabay pays 9% on Bioabsorb, 6% on its own brand and 0% on other brands (researcher §3), so a store-level "up to 9%" would be a lie for an ON tub. A price row may link to a specific CK rate row; the app shows price-after-cashback only if that rate row exists in today's API response. Otherwise it shows "Cashback depends on brand: see store". Every number reads "est." with "confirmed by the store in ~45 days".
- **Bring-your-own-price calculator:** Aarav pastes the price he sees on any site for a product in our list; the app does the maths with our label facts. No stored price is involved, so it can never be stale. It ships even if the weekly price routine slips.
- **"Suspiciously cheap" check:** if a price Aarav enters is under `suspicious_price_ratio` (default 0.6) × the lowest fresh price we have, show "This is 45% below what we've seen recently. Check the seller and use the brand's own verification." Only shown when we have a fresh price to compare against.
- **Later, not MVP:** **Ask CK** whether CashKaro or EarnKaro already receive product feeds from affiliate networks for these stores. If they do, prices could become automatic and the weekly routine would end.

### 5.2 Firestore model

The app reads **one document per app open** (plus a 1-read version check), with offline caching on. That keeps 1,000 daily users at about 2,000 reads a day, far under the free 50,000.

```
catalog_meta/current
  version: 14                    ← bumped on each publish
  publishedAt: timestamp
  minAppVersion: "1.0.0"         ← catalog shape the app must support

catalog_snapshots/{version}      ← the whole catalog, well under Firestore's 1 MB limit
  schemaVersion: 1
  stores:   [{ key, ckSlug, ckStoreId, name, kinds: ["supplements","equipment","activewear"],
               webOnlyFallback: true|false|null, webOnlyCheckedOn }]       ← API value wins when available
  products: [{ id: "on-gold-standard-whey-907g", brandId, name, type, packG, servingG,
               proteinPerServingG, servings, tags: ["veg","lactose_free"], labelSourceUrl,
               labelCheckedOn, verifyGuideId, authorisedStoreKeys: [...],
               prices: [{ storeKey, productUrl, pricePaise, mrpPaise, checkedOn, ckRateRowId? }] }]
  verifyGuides: [{ id, brandId, steps: [...], officialUrl, sourceUrl, checkedOn }]
  stacks:   [{ id, title, audience: "beginner"|"serious"|"women"|"home", items: [{ type, productIds: [...] }],
               note: "Commonly bought together. Not advice." }]

alert_send_log/{topic}           ← written only by the publish script: last send time per topic (frequency cap)
```

**Security rules:** the app can read `catalog_meta` and `catalog_snapshots`, nothing else, and can write nothing. Only the publish script, using a service-account key kept on the founder's laptop (gitignored, never in the app), can write. **Firebase App Check** (Play Integrity) is added in week 4 so only our real app can read.

**Who maintains it:** the founder, about 45 minutes every Monday: update `prices.csv` (Excel opens it), then run `npm run catalog:publish`. The script refuses to publish if anything is wrong (protein per serving larger than serving size, a price of ₹0, a store key not in `stores.csv`, a URL that isn't https, a date in the future), prints a plain-English list of what changed, and asks before writing. Git keeps every past version.

---

## 6. Click-out: one path, plus the web-only warning

Every "Shop & Earn" uses `useClickOut` exactly as in Cards.xtra: a guest sees "Log in to earn cashback" with a "continue without cashback" option, a signed-in user's CK id goes into `id=`, an unattributed link is never opened for a signed-in user, and every click logs `click_out`.

**Fitness-specific addition:** most fitness stores only pay on website orders (researcher position 3). When the store page says app orders don't track (`app_tracking_enabled_android = false`, or the `webOnlyFallback` from our list when the API is down), the first click-out to that store shows a one-time sheet: "Finish this order in your browser. If MuscleBlaze opens its app, go back. App orders don't earn cashback." Then it opens the link.

**Device test in week 2 (this can sink us):** `openUrl` uses `Linking.openURL`, which opens the phone's browser. The CK tracker then redirects to muscleblaze.com. **Assumption to test:** on a phone with the MuscleBlaze app installed, Android may pass that redirect to the app. Test with the MuscleBlaze, HealthKart, Nutrabay and Decathlon apps installed. If the app takes over, try opening in a Chrome Custom Tab (`expo-web-browser`) and test again. Whatever happens, write the result in `decision.md`.

---

## 7. Identity, env and accounts (decide in week 1)

| Item | Proposal | Who |
|---|---|---|
| Brand name | Needed before the first Play upload | Founder + GTM |
| Android package id | `in.cashkaro.<brandname>` (e.g. `in.cashkaro.fitkaro`). **Permanent once uploaded to Play**, even to internal testing | Founder, after the brand name |
| Play Console | CashKaro's organisation account (position 7) | **Ask CK** |
| Firebase | A **new** project per environment: `<brand>-dev`, `<brand>-prod`. Not Cards.xtra's project: separate analytics, and nothing to unpick at lift time | Founder creates it in the console (Claude can't create accounts); Claude sets it up |
| Firebase config files | `google-services.json` gitignored; on EAS it's a file environment variable read in `app.config.ts` via `process.env.GOOGLE_SERVICES_JSON ?? './google-services.json'` | Claude |
| Expo / EAS | New EAS project (`eas init`), same build profiles as Cards.xtra (`development`, `preview` arm64 APK, `production` AAB) | Founder logs in; Claude configures |
| CK API identity | **Ask CK:** do we get our own mini-app key or a source tag, so CashKaro can tell fitness-app clicks from Cards.xtra clicks? GTM needs this to prove the app adds value | Founder asks |
| CK tracking host for prod | **Ask CK.** Empty today. Store `cashback_url` from the API may already carry it. Confirm in the API check | Founder asks; Claude verifies |
| `.env` | `EXPO_PUBLIC_STAGE=prod`, `EXPO_PUBLIC_CK_API_KEY`, `EXPO_PUBLIC_CK_TRACKING_HOST`, optional `EXPO_PUBLIC_CK_BASE_URL`. No BankKaro keys | Founder pastes the values |

---

## 8. Remote Config, push, analytics

### 8.1 Remote Config flags

Each flag has a safe default built into the app, is read once per session, and never blocks start-up (the Cards.xtra pattern).

| Flag | Default | What it's for |
|---|---|---|
| `hidden_product_ids` | `[]` | Hide a product within minutes, without republishing (e.g. a brand gets an FSSAI notice, researcher §6) |
| `hidden_store_keys` | `[]` | Same, for a store (e.g. tracking broken) |
| `price_max_age_days` | `7` | After this many days a price hides itself |
| `suspicious_price_ratio` | `0.6` | Threshold for the "below what we've seen" note |
| `show_price_after_cashback` | `true` | Turn the estimate off if it proves wrong |
| `feature_stacks`, `feature_verify`, `feature_price_alerts`, `feature_restock` | `true` | Turn off a tool that misbehaves |
| `web_only_sheet` | `"once_per_store"` | `once_per_store` / `every_time`: A/B test against missing-cashback rate |
| `login_prompt_timing` | `"at_click_out"` | `at_click_out` (control) / `after_first_tool_use`: A/B test against attributed clicks |
| `min_supported_version` | `"1.0.0"` | Show "please update" on very old builds |
| `announcement` | `""` | One honest line (e.g. "MuscleBlaze sale ends Sunday") with a link. Empty = hidden |

### 8.2 Push (FCM) design

- **Price-drop alerts (Kabir, Aarav):** "Alert me" on a product subscribes the phone to the FCM topic `pd_<productId>`. When the publish script sees a fresh price at least 5% below that product's last fresh price, it lists the drops and, on "y", sends one message per topic: "ON Gold Standard 907 g: ₹3,449 on MuscleBlaze (was ₹3,625). Price checked today." Tapping it opens the product.
- **Sale alerts (Neha, Ishita):** topics `sale_<storeKey>` and `sales_all`, sent by the founder from the Firebase console (no code) for real sales only.
- **Restock reminders (Kabir):** no server. After a click-out on a product, ask "Remind me before it runs out?" The app works out servings ÷ scoops per day (asked, default 1) and schedules a reminder on the phone 7 days before the tub runs out. Nothing leaves the phone.
- **Why topics:** we never store which phone asked for what, so there's no user table and no personal data. The cost: we can't personalise beyond the topic, and Google says topic delivery can take a little longer, which is fine for weekly prices.
- **Permission:** Android 13+ asks before any notification. We ask only when the user taps "Alert me" or "Remind me", never at launch.
- **Channels:** `price_alerts`, `sales`, `restock`, so users can mute one kind in Android settings.
- **Limit:** the script refuses to send to the same topic twice within 24 hours (`alert_send_log`), and never sends more than 1 sales push a day.
- **Not changed:** the CK login `device_info.fcm_id` stays as the device id (as in Cards.xtra), because logout must send the same value. Swapping in the FCM token is a separate change to test with CK.

### 8.3 Analytics events

Same rules as Cards.xtra: names in one file, GA4 naming, no personal data. Personal data includes the phone number, name, email, UPI id, the exact cashback balance, and any free text typed.

**Keep from Cards.xtra:** `app_open`, `screen_view`, `otp_requested`, `otp_resend`, `otp_submitted`, `otp_failed`, `login`, `sign_up`, `logout`, `onboarding_guest_start`, `login_prompt_tap`, `click_out`, `clickout_blocked`, `api_error`, `search`, `search_no_results`, `withdraw_*`, `missing_cashback_*`, `order_select`, `share`, `select_content`.

**Don't carry over `notification_open`.** Cards.xtra logs a custom event with that name, but Firebase reserves `notification_open` for its own automatic push tracking. **Assumption:** the custom event is being dropped. Worth checking in Cards.xtra's DebugView.

**New:**

| Event | Params | Answers |
|---|---|---|
| `view_item` (GA4) | `item_id` (product id), `item_category` (type), `has_fresh_price` | Which products pull interest |
| `price_compare_view` | `item_id`, `offers_shown`, `offers_hidden_stale`, `has_after_cashback` | Is the weekly price routine keeping up? |
| `ppg_calc_use` | `item_id`, `source` (`catalog` / `own_price`) | Is the bring-your-own-price calculator used? |
| `price_sanity_shown` | `item_id`, `ratio_bucket` (`<40` / `40-60`) | How often the cheap warning fires |
| `store_view` | `store_key`, `has_live_rate` | API health per store |
| `web_only_sheet_shown` / `web_only_sheet_ack` | `store_key`, `variant` | Does the warning get read? |
| `verify_guide_view` / `verify_official_open` | `brand_id` | Is the genuine-check tool useful? |
| `stack_view` / `stack_item_select` | `stack_id`, `item_id` | Stack builder pull |
| `alert_subscribe` / `alert_unsubscribe` | `alert_type` (`price_drop` / `sale`), `item_id` or `store_key` | Retention hook uptake |
| `notif_permission_result` | `granted`, `surface` | Permission prompt drop-off |
| `push_tap` | `push_type`, `item_id` | Push → click-out |
| `restock_set` / `restock_tap` | `item_category`, `days_bucket` | Repeat-purchase loop |
| `catalog_load` | `version`, `from_cache`, `age_hours` | Is the catalog stale on phones? |
| `withdraw_threshold_view` | `progress_bucket` (`0-25` / `25-50` / `50-75` / `75-100` / `100+` %) | The ₹250 problem for Aarav, without logging the amount |

**Where users come from:** Firebase records the Play install campaign automatically. Creators (Vikram) and CashKaro push get Play links tagged `utm_source=earnkaro|cashkaro_push|reddit`, `utm_campaign=<creator code>`. A creator code is a public handle, not the shopper's data. **Ask CK:** the CK tracker link has one user slot (`id=`), the shopper's. **Assumption:** a creator can't also earn on the same in-app click without CK backend work. Install-level credit is possible on day 1; per-order creator revenue needs CK.

---

## 9. Testing

| Layer | What | When it runs |
|---|---|---|
| Pure logic (Jest, Node) | ₹/g maths in paise; price after cashback (including Nutrabay "0% on other brands" → no estimate); staleness cut-off; cheap-price check; restock date; topic names; price-drop diff; click-out link builder; money formatting | `npm test`, every push |
| Catalog check | zod schema + sense rules over every CSV in `catalog/` | `npm run catalog:check` in CI and before each publish. Bad data never reaches phones |
| API contracts | Recorded production responses for our stores (from the week-1 check) as fixtures; mappers tested against them; zod contract warnings reported to Crashlytics, never shown to users | `npm test` |
| Copied infrastructure | Bring Cards.xtra's existing tests across with the code (`http/__tests__`, analytics guard, mappers) | `npm test` |
| Rule checks | (a) no imports outside the app folder; (b) no hex colours or number font sizes outside `src/tokens` (simple file scan); (c) no event param named like personal data (existing guard) | `npm test` |
| On a real phone (founder, ~30 min per build) | A checklist in `docs/device-checklist.md`: 360 dp width at 130 % font size, guest → login → click-out, browser vs store-app hand-off (section 6), notifications allowed and denied, airplane mode, Firebase DebugView shows events | Each `preview` APK |
| Money end-to-end | A tester makes one real small order through the app on a fast-tracking store, then checks it appears in CK orders. Fitness stores confirm in 45–60 days, so we can only verify that it **tracked**, not that it confirmed, before launch | Week 4 |

---

## 10. The 4-week build plan

Founder hours are estimates. Claude writes all code; the founder decides, enters data, clicks consoles and tests on the phone.

### Week 1: Prove the data exists, set up the app

| Day | Claude | Founder |
|---|---|---|
| 1 | Add `mini-apps` to root `tsconfig` exclude. Write `tools/probe-api.ts` (read-only GETs) and try production `/offers/{slug}` and `/offers/category/...` for MuscleBlaze, HealthKart, Nutrabay, Hyugalife, Decathlon, Amazon, Flipkart. Record which return rates, `cashback_url` and tracking fields | Send the CK team the asks: fitness stores mapped to the mini-app (or a `fitness` category), prod tracking host, own key/source tag, org Play account, account-deletion URL, Amazon "rewards" withdrawability |
| 2–3 | Scaffold the Expo app; copy infra (section 3); strip BankKaro; set up metro/jest/tsconfig so nothing leaks from the parent; fitness CI workflow; placeholder tokens with the Cards.xtra names | Pick the brand name and package id. Create the Firebase dev project and EAS project. Start 10–15 user calls (researcher Q6) |
| 4–5 | Catalog schema, `catalog:check`, `catalog:publish` (writes to dev Firestore only), Firestore rules, `useCatalog`. Login/OTP on prod in the new shell | Fill `products.csv` for the first 30 products (~1 h), first `prices.csv` (~45 min), `stores.csv` slugs |
| **Gate (Fri)** | **Go** if production returns a rate and a tracked `cashback_url` for at least 4 of the 7 stores. **No-go:** we stop UI work and wait for CK; the catalog work isn't wasted | Go/no-go call |

**Week 1 done when:** the app runs on the founder's phone, login works on production, 30 products load from Firestore, CI is green, and the gate has a written answer.

### Week 2: The core loop (find → compare → click out)

- Claude: brand tokens in (founder supplies colours and logo); Home (search, "best ₹/g today", stores by kind); Product page (label facts, prices with dates, ₹/g, price after cashback where clear, "Shop & Earn" per store); Store page (live rate, coupons, tracking speed, confirm days); bring-your-own-price calculator; web-only sheet; empty and error states everywhere.
- Founder: device test of the store-app hand-off (section 6) with the 4 store apps installed; the first Monday price update using `catalog-howto.md`.
- **Done when:** a tester's click-out from a product page shows up in that tester's CashKaro exit clicks (Missing Cashback → retailers list), and Kabir's question gets a screen that answers it: rupees per gram after cashback, from a store he trusts.

### Week 3: The reasons to come back

- Claude: copy Earnings, Withdraw and Orders (with a "₹X to go until you can withdraw ₹250" bar for Aarav, bucketed in analytics); verify-genuine guides for ~10 brands with links to the official checks; 5 curated stacks (beginner, serious, women's, plant/lactose-free, home gym starter for Neha); price-drop topics + script sender; restock reminders; Remote Config flags; all new analytics events.
- Founder: write the 10 verify guides from the brands' own pages (~1.5 h), the 5 stacks (~1 h); test notifications.
- **Done when:** a price change published from the laptop reaches a subscribed phone, and tapping it lands on the product.

### Week 4: Make it shippable

- Claude: copy missing cashback (15 screens, already built). If it slips, Get Help links to CashKaro's own claim page for now, and this is fine at launch because fitness orders take 45–60 days to confirm; App Check; Crashlytics; new privacy policy text (catalog data, on-phone reminders, topics, no personal data in Firestore); Play data-safety answers; "Delete account" → **Ask CK** for the CashKaro account-deletion page and link to it (Play requires an in-app path for apps that create accounts); production Firebase project; `production` AAB.
- Founder: full device checklist at 360 dp / 130 %; Play listing (screenshots, text, no health claims); one real tracked test order; upload to internal testing.
- **Done when:** the AAB is on the internal testing track, the device checklist passes, and `decision.md` holds the week's decisions.

### If we fall behind, cut in this order
1. Public share pages for stacks (a Firebase Hosting static page per curated stack for Vikram to send; planned as v1.1, not in the weeks above)
2. Restock reminders
3. Stack builder
4. Missing-cashback screens (use the interim link)

**Never cut:** login, the attributed click-out with the web-only warning, ₹/g compare with dated prices, verify guides, earnings and withdraw.

---

## 11. Risks I see

| Risk | Likelihood | What we do |
|---|---|---|
| CK can't expose fitness stores or the store page on prod in time | High (it is broken today) | Week-1 gate; don't build UI on hope |
| Store app hijacks the click-out → cashback lost → users blame us | Medium | Week-2 device test, Custom Tab fallback, web-only sheet |
| Weekly price routine slips → prices hide → the main tool looks empty | Medium | Bring-your-own-price calculator always works; `catalog_load` and `price_compare_view.offers_hidden_stale` show it on a dashboard; cut the list to 20 products rather than show stale prices |
| Copied code drifts from Cards.xtra (a fix lands in one app only) | Certain, slowly | `provenance.md` with source commit; monthly diff of `src/api/http` and `src/lib/clickOut*` |
| Personal Play account forces a 14-day closed test | Avoidable | Use CashKaro's organisation account |
| Free Firebase limits | Low | One-document catalog, cached; publish script runs on the laptop, so no Cloud Functions |
| Health-claim wording slips into stacks or push copy | Medium | `catalog:check` blocks a short list of claim words ("builds muscle", "boosts", "cures", "burns fat") in stack and push text |
